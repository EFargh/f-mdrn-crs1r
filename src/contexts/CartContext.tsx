import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useEffect } from 'react';
import { Product } from '../types/Product';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

interface CartItem extends Product {
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  placeOrder: (shippingDetails: any) => Promise<boolean>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedCart = localStorage.getItem('cart');
        return savedCart ? JSON.parse(savedCart) : [];
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
        return [];
      }
    }
    return [];
  });
  const [loading, setLoading] = useState(false);

  // Load cart from Supabase when user logs in
  useEffect(() => {
    if (isAuthenticated && user) {
      loadCartFromSupabase();
    }
  }, [isAuthenticated, user]);

  // Persist cart to localStorage for guests, Supabase for authenticated users
  useEffect(() => {
    if (isAuthenticated && user) {
      // Save to Supabase for authenticated users
      saveCartToSupabase();
    } else {
      // Save to localStorage for guests
      try {
        localStorage.setItem('cart', JSON.stringify(items));
      } catch (error) {
        console.error('Error saving cart to localStorage:', error);
      }
    }
  }, [items, isAuthenticated, user]);

  const loadCartFromSupabase = async () => {
    if (!user) return;

    console.log('🛒 Loading cart from Supabase for user:', user.id);
    setLoading(true);
    try {
      const { data: cartItems, error } = await supabase
        .from('cart_items')
        .select(`
          *,
          products (
            id,
            name_ar,
            name_en,
            description_ar,
            description_en,
            price,
            image,
            category,
            rating,
            reviews,
            in_stock,
            stock_quantity
          )
        `)
        .eq('user_id', user.id);

      console.log('🛒 Cart query response:', { cartItems, error });

      if (error) {
        console.error('Error loading cart from Supabase:', error);
        return;
      }

      if (cartItems) {
        const cartItemsWithProducts = cartItems
          .filter(item => item.products) // Filter out items with deleted products
          .map(item => ({
            id: item.products.id,
            name_ar: item.products.name_ar,
            name_en: item.products.name_en,
            description_ar: item.products.description_ar,
            description_en: item.products.description_en,
            price: item.products.price,
            image: item.products.image,
            category: item.products.category,
            rating: item.products.rating,
            reviews: item.products.reviews,
            in_stock: item.products.in_stock,
            stock_quantity: item.products.stock_quantity,
            quantity: item.quantity,
          }));

        // Merge with localStorage cart if exists
        const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
        const mergedCart = mergeCartItems(cartItemsWithProducts, localCart);
        
        setItems(mergedCart);
        
        // Clear localStorage after merging
        localStorage.removeItem('cart');
      }
    } catch (error) {
      console.error('Error loading cart from Supabase:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveCartToSupabase = async () => {
    if (!user || items.length === 0) return;

    try {
      // Upsert cart items to handle duplicates
      const cartItemsToInsert = items.map(item => ({
        user_id: user.id,
        product_id: item.id,
        quantity: item.quantity,
      }));

      const { error } = await supabase
        .from('cart_items')
        .upsert(cartItemsToInsert, {
          onConflict: 'user_id,product_id'
        });

      if (error) {
        console.error('Error saving cart to Supabase:', error);
      }
    } catch (error) {
      console.error('Error saving cart to Supabase:', error);
    }
  };

  const mergeCartItems = (supabaseCart: CartItem[], localCart: CartItem[]): CartItem[] => {
    const merged = [...supabaseCart];
    
    localCart.forEach(localItem => {
      const existingIndex = merged.findIndex(item => item.id === localItem.id);
      if (existingIndex >= 0) {
        // Merge quantities
        merged[existingIndex].quantity += localItem.quantity;
      } else {
        // Add new item
        merged.push(localItem);
      }
    });
    
    return merged;
  };

  const addToCart = async (product: Product) => {
    if (!user) {
      // For guests, use local storage with stock check
      if (product.stock_quantity <= 0) {
        alert('This product is out of stock');
        return;
      }
      
      setItems(prevItems => {
        const existingItem = prevItems.find(item => item.id === product.id);
        const currentQuantity = existingItem ? existingItem.quantity : 0;
        
        if (currentQuantity + 1 > product.stock_quantity) {
          alert(`Only ${product.stock_quantity} items available in stock`);
          return prevItems;
        }
        
        if (existingItem) {
          return prevItems.map(item =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }
        return [...prevItems, { ...product, quantity: 1 }];
      });
      return;
    }

    // For authenticated users, use Edge Function with proper authentication
    try {
      // Get the current session and access token
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session?.access_token) {
        alert('Authentication required. Please log in again.');
        return;
      }

      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/cart-operations/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          user_id: user.id,
          product_id: product.id,
          quantity: 1,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.error || 'Failed to add item to cart');
        return;
      }

      // Reload cart from Supabase to get updated state
      await loadCartFromSupabase();
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add item to cart');
    }
  };

  const removeFromCart = async (productId: string) => {
    if (!user) {
      // For guests, update local state (localStorage persistence handled by useEffect)
      setItems(prevItems => prevItems.filter(item => item.id !== productId));
      return;
    }

    // For authenticated users, use Edge Function
    try {
      // Get the current session and access token
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session?.access_token) {
        alert('Authentication required. Please log in again.');
        return;
      }

      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/cart-operations/remove`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          user_id: user.id,
          product_id: productId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.error || 'Failed to remove item from cart');
        return;
      }

      // Reload cart from Supabase to get updated state
      await loadCartFromSupabase();
    } catch (error) {
      console.error('Error removing from cart:', error);
      alert('Failed to remove item from cart');
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    if (!user) {
      // For guests, use local storage with stock check
      setItems(prevItems =>
        prevItems.map(item => {
          if (item.id === productId) {
            if (quantity > item.stock_quantity) {
              alert(`Only ${item.stock_quantity} items available in stock`);
              return item;
            }
            return { ...item, quantity };
          }
          return item;
        })
      );
      return;
    }

    // For authenticated users, use Edge Function
    try {
      // Get the current session and access token
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session?.access_token) {
        alert('Authentication required. Please log in again.');
        return;
      }

      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/cart-operations/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          user_id: user.id,
          product_id: productId,
          quantity: quantity,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.error || 'Failed to update cart');
        return;
      }

      // Reload cart from Supabase to get updated state
      await loadCartFromSupabase();
    } catch (error) {
      console.error('Error updating cart:', error);
      alert('Failed to update cart');
    }
  };

  const clearCart = async () => {
    if (!user) {
      // For guests, clear local state (localStorage persistence handled by useEffect)
      setItems([]);
      return;
    }

    // For authenticated users, clear cart in Supabase
    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id);

      if (error) {
        console.error('Error clearing cart:', error);
        alert('Failed to clear cart');
        return;
      }

      // Update local state
      setItems([]);
    } catch (error) {
      console.error('Error clearing cart:', error);
      alert('Failed to clear cart');
    }
  };

  const placeOrder = async (shippingDetails: any): Promise<boolean> => {
    if (!user || items.length === 0) {
      return false;
    }

    try {
      // Use Edge Function for order creation
      // Get the current session and access token
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session?.access_token) {
        alert('Authentication required. Please log in again.');
        return false;
      }

      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          userId: user.id,
          items: items.map(item => ({
            product_id: item.id,
            name_ar: item.name_ar,
            name_en: item.name_en,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
          })),
          shippingAddress: shippingDetails,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        console.error('Error creating order:', result.error);
        return false;
      }

      // Clear local cart state
      clearCart();
      return true;
    } catch (error) {
      console.error('Error placing order:', error);
      return false;
    }
  };

  const placeOrderOld = async (shippingDetails: any): Promise<boolean> => {
    if (!user || items.length === 0) {
      return false;
    }

    try {
      // Calculate totals
      const subtotal = totalPrice;
      const shippingCost = subtotal >= 200 ? 0 : 25;
      const tax = subtotal * 0.15;
      const total = subtotal + shippingCost + tax;

      // Prepare order data
      const orderData = {
        user_id: user.id,
        total_amount: total,
        status: 'pending',
        items: items.map(item => ({
          product_id: item.id,
          name_ar: item.name_ar,
          name_en: item.name_en,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        shipping_address: shippingDetails,
      };

      // Create order in database
      const { data, error } = await supabase
        .from('orders')
        .insert(orderData)
        .select()
        .single();

      if (error) {
        console.error('Error creating order:', error);
        return false;
      }

      // Update stock quantities for each product
      for (const item of items) {
        const { error: stockError } = await supabase.rpc('decrement_stock', {
          product_id: item.id,
          quantity: item.quantity,
        });

        if (stockError) {
          console.error('Error updating stock for product:', item.id, stockError);
          // Continue with other products even if one fails
        }
      }

      // Clear cart after successful order
      clearCart();
      
      // Clear cart from Supabase
      if (user) {
        await supabase
          .from('cart_items')
          .delete()
          .eq('user_id', user.id);
      }

      return true;
    } catch (error) {
      console.error('Error placing order:', error);
      return false;
    }
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const value = {
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice,
    placeOrder,
    loading,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
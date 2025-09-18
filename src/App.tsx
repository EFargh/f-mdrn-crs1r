import { useState, useMemo, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import { CartProvider } from './contexts/CartContext';
import { AuthProvider } from './contexts/AuthContext';
import { AdminLayout } from './layouts/AdminLayout';
import { supabase } from './lib/supabase';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductGrid } from './components/ProductGrid';
import ProductDetail from './components/ProductDetail';
import { Cart } from './components/Cart';
import { AuthModal } from './components/AuthModal';
import { Dashboard } from './pages/admin/Dashboard';
import { HeroManagement } from './pages/admin/HeroManagement';
import { ProductManagement } from './pages/admin/ProductManagement';
import { Checkout } from './pages/Checkout';
import { Profile } from './pages/Profile';
import { CustomerOrders } from './pages/CustomerOrders';
import { Orders } from './pages/admin/Orders';
import { Customers } from './pages/admin/Customers';
import { Analytics } from './pages/admin/Analytics';
import { StoreSettings } from './pages/admin/StoreSettings';
import { Product, productRowToProduct } from './types/Product';

function StoreFront() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [productLoadError, setProductLoadError] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    console.log('🔍 Starting to load products...');
    console.log('🔗 Supabase URL:', import.meta.env.VITE_SUPABASE_URL);
    console.log('🔑 Supabase Anon Key exists:', !!import.meta.env.VITE_SUPABASE_ANON_KEY);
    
    // Reset error state
    setProductLoadError(null);
    
    try {
      console.log('📡 Using Supabase client to load products...');
      
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('in_stock', true)
        .order('created_at', { ascending: false });
      
      console.log('🔧 Query completed, processing response...');

      console.log('📊 Supabase response:', { data, error });
      console.log('📈 Data length:', data?.length || 0);

      if (data) {
        console.log('✅ Raw data from Supabase:', data);
        const productsData = data.map(productRowToProduct);
        console.log('✅ Processed products data:', productsData);
        setProducts(productsData);
        
        if (productsData.length === 0) {
          console.log('⚠️ No in-stock products found in database - adding sample data');
          // Add sample products directly via REST API
          await addSampleProducts();
          // Retry loading
          setTimeout(() => loadProducts(), 1000);
        }
      } else {
        console.log('⚠️ No data returned from Supabase');
        setProductLoadError('No data returned from database.');
      }
    } catch (error) {
      console.error('💥 Network/JavaScript error:', error);
      
      if (error instanceof Error && error.name === 'TimeoutError') {
        console.error('⏱️ Request timed out - network or server issue');
        setProductLoadError('Connection timeout - please check your internet connection or try again later.');
      } else {
        if (error instanceof Error) {
          console.error('💥 Error stack:', error.stack);
          setProductLoadError(`Connection Error: ${error.message}`);
        } else {
          console.error('💥 Unknown error type:', typeof error, error);
          setProductLoadError('Unknown error occurred while loading products');
        }
      }
    } finally {
      console.log('🏁 Finished loading products');
      setLoading(false);
    }
  };

  const addSampleProducts = async () => {
    console.log('🌱 Adding sample products...');
    const sampleProducts = [
      {
        name_ar: 'هاتف ذكي متطور',
        name_en: 'Advanced Smartphone',
        description_ar: 'هاتف ذكي بمواصفات عالية وكاميرا متطورة',
        description_en: 'High-spec smartphone with advanced camera',
        price: 899.99,
        image: 'https://images.pexels.com/photos/404280/pexels-photo-404280.jpeg',
        category: 'electronics',
        rating: 4.5,
        reviews: 128,
        in_stock: true,
        stock_quantity: 50
      },
      {
        name_ar: 'لابتوب للألعاب',
        name_en: 'Gaming Laptop',
        description_ar: 'لابتوب قوي مخصص للألعاب والتصميم',
        description_en: 'Powerful laptop for gaming and design',
        price: 1299.99,
        image: 'https://images.pexels.com/photos/18105/pexels-photo.jpg',
        category: 'electronics',
        rating: 4.7,
        reviews: 89,
        in_stock: true,
        stock_quantity: 25
      }
    ];

    try {
      const { error } = await supabase
        .from('products')
        .insert(sampleProducts as any);
      
      if (!error) {
        console.log('✅ Sample products added successfully');
      } else {
        console.error('❌ Failed to add sample products:', error);
      }
    } catch (error) {
      console.error('❌ Error adding sample products:', error);
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;

      return matchesCategory && product.in_stock;
    });
  }, [products, selectedCategory]);

  return (
    <div className="min-h-screen bg-gray-100">
      <Header
        onCategoryChange={setSelectedCategory}
        onShowCart={() => setShowCart(true)}
        onShowAuth={() => setShowAuth(true)}
      />

      {/* Hero Section */}
      <HeroSection />

      <main className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-xl text-gray-600">Loading products...</p>
            </div>
          </div>
        ) : productLoadError ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="text-6xl mb-4 text-red-500">⚠️</div>
              <h2 className="text-2xl font-bold text-red-600 mb-2">Error Loading Products</h2>
              <p className="text-red-500 mb-4">{productLoadError}</p>
              <p className="text-gray-600 text-sm mb-4">
                Check the browser console for detailed error information.
                <br />
                This is likely due to Row Level Security (RLS) policies or database configuration.
              </p>
              <button
                onClick={loadProducts}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Retry Loading Products
              </button>
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center text-gray-600">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-xl">No products found</p>
            </div>
          </div>
        ) : (
          <ProductGrid
            products={filteredProducts}
            onProductClick={setSelectedProduct}
          />
        )}
      </main>

      {/* Modals */}
      {selectedProduct && (
        <ProductDetail
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
      
      <Cart
        isOpen={showCart}
        onClose={() => setShowCart(false)}
      />
      
      <AuthModal
        isOpen={showAuth}
        onClose={() => setShowAuth(false)}
      />
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <CartProvider>
            <Routes>
              {/* Store Routes */}
              <Route path="/" element={<StoreFront />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/orders" element={<CustomerOrders />} />
              
              {/* Admin Routes */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="hero" element={<HeroManagement />} />
                <Route path="products" element={<ProductManagement />} />
                <Route path="orders" element={<Orders />} />
                <Route path="customers" element={<Customers />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="settings" element={<StoreSettings />} />
              </Route>
              
              {/* Catch all route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </CartProvider>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
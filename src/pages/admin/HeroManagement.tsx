import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye, EyeOff, ArrowUp, ArrowDown, Save, X, ShoppingCart, Package } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { NeumorphicButton } from '../../components/NeumorphicButton';
import { NeumorphicCard } from '../../components/NeumorphicCard';
import { ImageUpload } from '../../components/ImageUpload';
import { ProductSelector } from '../../components/ProductSelector';
import { HeroCardTypeSelector } from '../../components/HeroCardTypeSelector';
import { Product } from '../../types/Product';

interface HeroCard {
  id?: string;
  title_ar: string;
  title_en: string;
  subtitle_ar: string;
  subtitle_en: string;
  description_ar: string;
  description_en: string;
  offer_ar: string;
  offer_en: string;
  discount_ar: string;
  discount_en: string;
  image: string;
  background_color: string;
  text_color: string;
  accent_color: string;
  hours_ar?: string;
  hours_en?: string;
  rating?: number;
  reviews?: number;
  location_ar?: string;
  location_en?: string;
  is_active: boolean;
  sort_order: number;
  product_id?: string;
  discount_percentage?: number;
  original_price?: number;
  special_price?: number;
  show_add_to_cart?: boolean;
  cta_type?: string;
  created_at?: string;
  updated_at?: string;
}

const backgroundColors = [
  { value: 'from-orange-400 to-yellow-500', label: 'Orange to Yellow' },
  { value: 'from-blue-500 to-purple-600', label: 'Blue to Purple' },
  { value: 'from-pink-400 to-rose-500', label: 'Pink to Rose' },
  { value: 'from-green-400 to-emerald-500', label: 'Green to Emerald' },
  { value: 'from-red-400 to-pink-500', label: 'Red to Pink' },
  { value: 'from-indigo-400 to-blue-500', label: 'Indigo to Blue' },
  { value: 'from-yellow-400 to-orange-500', label: 'Yellow to Orange' },
  { value: 'from-purple-400 to-indigo-500', label: 'Purple to Indigo' },
];

const accentColors = [
  { value: 'bg-orange-600', label: 'Orange' },
  { value: 'bg-blue-600', label: 'Blue' },
  { value: 'bg-pink-600', label: 'Pink' },
  { value: 'bg-green-600', label: 'Green' },
  { value: 'bg-red-600', label: 'Red' },
  { value: 'bg-indigo-600', label: 'Indigo' },
  { value: 'bg-purple-600', label: 'Purple' },
  { value: 'bg-yellow-600', label: 'Yellow' },
];

export const HeroManagement: React.FC = () => {
  const { language, isRTL, t } = useLanguage();
  const [heroCards, setHeroCards] = useState<HeroCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCard, setEditingCard] = useState<HeroCard | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showProductSelector, setShowProductSelector] = useState(false);
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Helper function to get auth token
  const getAuthToken = async () => {
    const { supabase } = await import('../../lib/supabase');
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token;
  };
  const [formData, setFormData] = useState<HeroCard>({
    title_ar: '',
    title_en: '',
    subtitle_ar: '',
    subtitle_en: '',
    description_ar: '',
    description_en: '',
    offer_ar: '',
    offer_en: '',
    discount_ar: '',
    discount_en: '',
    image: '',
    background_color: 'from-orange-400 to-yellow-500',
    text_color: 'text-white',
    accent_color: 'bg-orange-600',
    hours_ar: '',
    hours_en: '',
    rating: 0,
    reviews: 0,
    location_ar: '',
    location_en: '',
    is_active: true,
    sort_order: 0,
    product_id: '',
    discount_percentage: 0,
    original_price: 0,
    special_price: 0,
    show_add_to_cart: false,
    cta_type: 'general',
  });

  useEffect(() => {
    loadHeroCards();
  }, []);

  // Test database connection function
  const testDatabaseConnection = async () => {
    console.log('🧪 Testing database connection...');
    try {
      const token = await getAuthToken();
      console.log('🔑 Auth token:', token ? 'Present' : 'Missing');
      
      if (!token) {
        alert('No authentication token found. Please log in.');
        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/hero-management`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      console.log('📡 Test response status:', response.status);
      console.log('📡 Test response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Test failed:', errorText);
        alert(`Database connection test failed: ${response.status} ${response.statusText}\n\nError: ${errorText}`);
        return;
      }

      const result = await response.json();
      console.log('📊 Test result:', result);
      
      alert(`Database connection test successful!\n\nFound ${result.heroCards?.length || 0} hero cards in database.`);
    } catch (error) {
      console.error('💥 Test error:', error);
      alert(`Database connection test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const loadHeroCards = async () => {
    try {
      setLoading(true);
      
      // First try direct Supabase client approach
      try {
        console.log('🎯 Attempting direct database connection for admin...');
        const { supabase } = await import('../../lib/supabase');
        
        const { data: heroCardsData, error } = await supabase
          .from('hero_cards')
          .select('*')
          .order('sort_order', { ascending: true });

        if (error) {
          console.log('❌ Direct database error:', error);
          throw error;
        }

        if (heroCardsData) {
          console.log('✅ Found hero cards via direct connection:', heroCardsData.length);
          setHeroCards(heroCardsData);
          return;
        }
      } catch (dbError) {
        console.log('❌ Direct database connection failed, trying API fallback:', dbError);
        
        // Fallback to API approach
        const token = await getAuthToken();
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/hero-management`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();
        
        if (result.success) {
          setHeroCards(result.heroCards);
        } else {
          console.error('Error loading hero cards:', result.error);
        }
      }
    } catch (error) {
      console.error('Error loading hero cards:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    console.log('🚀 Starting card creation flow');
    setEditingCard(null);
    setSelectedProduct(null);
    setShowTypeSelector(true);
  };

  const handleTypeSelection = (type: 'traditional' | 'product') => {
    console.log('🎯 Type selected:', type);
    setShowTypeSelector(false);
    
    if (type === 'traditional') {
      // Traditional card - empty form
      setFormData({
        title_ar: '',
        title_en: '',
        subtitle_ar: '',
        subtitle_en: '',
        description_ar: '',
        description_en: '',
        offer_ar: '',
        offer_en: '',
        discount_ar: '',
        discount_en: '',
        image: '',
        background_color: 'from-orange-400 to-yellow-500',
        text_color: 'text-white',
        accent_color: 'bg-orange-600',
        hours_ar: '',
        hours_en: '',
        rating: 0,
        reviews: 0,
        location_ar: '',
        location_en: '',
        is_active: true,
        sort_order: heroCards.length,
        product_id: '',
        discount_percentage: 0,
        original_price: 0,
        special_price: 0,
        show_add_to_cart: false,
        cta_type: 'general',
      });
      setShowForm(true);
    } else {
      // Product card - show product selector first
      setShowProductSelector(true);
    }
  };

  const handleEdit = (card: HeroCard) => {
    setEditingCard(card);
    setFormData(card);
    setSelectedProduct(null); // Will be loaded if needed
    setShowForm(true);
  };

  const handleProductSelect = (product: Product | null) => {
    if (product) {
      setSelectedProduct(product);
      
      // Check if we're creating a new product card (editingCard is null)
      const isNewProductCard = !editingCard;
      
      if (isNewProductCard) {
        // Pre-fill form for new product card
        setFormData({
          title_ar: product.name_ar,
          title_en: product.name_en,
          subtitle_ar: 'عرض خاص',
          subtitle_en: 'Special Offer',
          description_ar: product.description_ar,
          description_en: product.description_en,
          offer_ar: 'عرض محدود',
          offer_en: 'Limited Offer',
          discount_ar: 'خصم حصري',
          discount_en: 'Exclusive Discount',
          image: product.image,
          background_color: 'from-blue-500 to-purple-600',
          text_color: 'text-white',
          accent_color: 'bg-blue-600',
          hours_ar: '',
          hours_en: '',
          rating: product.rating || 4.5,
          reviews: product.reviews || 0,
          location_ar: '',
          location_en: '',
          is_active: true,
          sort_order: heroCards.length,
          product_id: product.id,
          original_price: product.price,
          special_price: product.price * 0.9, // 10% discount by default
          discount_percentage: 10,
          show_add_to_cart: true,
          cta_type: 'product',
        });
        setShowProductSelector(false);
        setShowForm(true);
      } else {
        // Update existing form data
        setFormData(prev => ({
          ...prev,
          product_id: product.id,
          original_price: product.price,
          special_price: product.price,
          show_add_to_cart: true,
          cta_type: 'product',
          // Auto-populate some fields if empty
          title_en: prev.title_en || product.name_en,
          title_ar: prev.title_ar || product.name_ar,
          description_en: prev.description_en || product.description_en,
          description_ar: prev.description_ar || product.description_ar,
          image: prev.image || product.image,
        }));
      }
    } else {
      setSelectedProduct(null);
      setFormData(prev => ({
        ...prev,
        product_id: '',
        original_price: 0,
        special_price: 0,
        discount_percentage: 0,
        show_add_to_cart: false,
        cta_type: 'general',
      }));
    }
  };

  const handleDiscountChange = (percentage: number) => {
    if (selectedProduct && formData.original_price > 0) {
      const discountAmount = (formData.original_price * percentage) / 100;
      const specialPrice = formData.original_price - discountAmount;
      setFormData(prev => ({
        ...prev,
        discount_percentage: percentage,
        special_price: Math.max(0, specialPrice),
      }));
    }
  };

  const handleSave = async () => {
    try {
      const isEditing = !!editingCard;
      const url = isEditing 
        ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/hero-management/${editingCard!.id}`
        : `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/hero-management`;

      const token = await getAuthToken();
      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      
      if (result.success) {
        await loadHeroCards();
        // Notify other components that hero cards have been updated
        window.dispatchEvent(new CustomEvent('heroCardsUpdated'));
        setShowForm(false);
        setEditingCard(null);
      } else {
        console.error('Error saving hero card:', result.error);
        alert('Error saving hero card: ' + result.error);
      }
    } catch (error) {
      console.error('Error saving hero card:', error);
      alert('Error saving hero card');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this hero card?')) return;

    console.log('🗑️ Attempting to delete hero card:', id);

    try {
      // First try direct Supabase client approach
      try {
        console.log('🎯 Attempting direct database delete...');
        const { supabase } = await import('../../lib/supabase');
        
        const { error } = await supabase
          .from('hero_cards')
          .delete()
          .eq('id', id);

        if (error) {
          console.log('❌ Direct delete error:', error);
          throw error;
        }

        console.log('✅ Hero card deleted successfully via direct connection');
        await loadHeroCards();
        // Notify other components that hero cards have been updated
        window.dispatchEvent(new CustomEvent('heroCardsUpdated'));
        alert('Hero card deleted successfully');
        return;

      } catch (dbError) {
        console.log('❌ Direct database delete failed, trying API fallback:', dbError);
        
        // Fallback to API approach
        const token = await getAuthToken();
        if (!token) {
          alert('Authentication required. Please log in again.');
          return;
        }

        console.log('🔑 Auth token obtained, making DELETE request...');
        
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/hero-management/${id}`,
          {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
          }
        );

        console.log('📡 Delete response status:', response.status);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ Delete request failed:', errorText);
          alert(`Error deleting hero card: ${response.status} ${response.statusText}`);
          return;
        }

        const result = await response.json();
        console.log('📊 Delete result:', result);
        
        if (result.success) {
          console.log('✅ Hero card deleted successfully via API');
          await loadHeroCards();
          // Notify other components that hero cards have been updated
          window.dispatchEvent(new CustomEvent('heroCardsUpdated'));
          alert('Hero card deleted successfully');
        } else {
          console.error('Error deleting hero card:', result.error);
          alert('Error deleting hero card: ' + (result.error || 'Unknown error'));
        }
      }
    } catch (error) {
      console.error('Error deleting hero card:', error);
      alert('Error deleting hero card: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  const handleToggleActive = async (card: HeroCard) => {
    try {
      const token = await getAuthToken();
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/hero-management/${card.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ is_active: !card.is_active }),
        }
      );

      const result = await response.json();
      
      if (result.success) {
        await loadHeroCards();
        // Notify other components that hero cards have been updated
        window.dispatchEvent(new CustomEvent('heroCardsUpdated'));
      } else {
        console.error('Error toggling hero card:', result.error);
      }
    } catch (error) {
      console.error('Error toggling hero card:', error);
    }
  };

  const handleMoveUp = async (index: number) => {
    if (index === 0) return;
    
    console.log('⬆️ Moving hero card up from index:', index);
    
    const newCards = [...heroCards];
    [newCards[index], newCards[index - 1]] = [newCards[index - 1], newCards[index]];
    
    // Update sort orders
    newCards.forEach((card, idx) => {
      card.sort_order = idx;
    });
    
    setHeroCards(newCards);
    
    // Update in database
    try {
      const token = await getAuthToken();
      if (!token) {
        alert('Authentication required. Please log in again.');
        return;
      }

      console.log('🔄 Updating sort orders in database...');
      
      const updatePromises = newCards.map(async (card) => {
        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/hero-management/${card.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ sort_order: card.sort_order }),
        });

        if (!response.ok) {
          throw new Error(`Failed to update card ${card.id}: ${response.status}`);
        }

        return response.json();
      });

      await Promise.all(updatePromises);
      
      console.log('✅ Sort order updated successfully');
      // Notify other components that hero cards have been updated
      window.dispatchEvent(new CustomEvent('heroCardsUpdated'));
    } catch (error) {
      console.error('Error updating sort order:', error);
      alert('Error updating card order. Please try again.');
      // Reload to get correct order from database
      await loadHeroCards();
    }
  };

  const handleMoveDown = async (index: number) => {
    if (index === heroCards.length - 1) return;
    
    console.log('⬇️ Moving hero card down from index:', index);
    
    const newCards = [...heroCards];
    [newCards[index], newCards[index + 1]] = [newCards[index + 1], newCards[index]];
    
    // Update sort orders
    newCards.forEach((card, idx) => {
      card.sort_order = idx;
    });
    
    setHeroCards(newCards);
    
    // Update in database
    try {
      const token = await getAuthToken();
      if (!token) {
        alert('Authentication required. Please log in again.');
        return;
      }

      console.log('🔄 Updating sort orders in database...');
      
      const updatePromises = newCards.map(async (card) => {
        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/hero-management/${card.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ sort_order: card.sort_order }),
        });

        if (!response.ok) {
          throw new Error(`Failed to update card ${card.id}: ${response.status}`);
        }

        return response.json();
      });

      await Promise.all(updatePromises);
      
      console.log('✅ Sort order updated successfully');
      // Notify other components that hero cards have been updated
      window.dispatchEvent(new CustomEvent('heroCardsUpdated'));
    } catch (error) {
      console.error('Error updating sort order:', error);
      alert('Error updating card order. Please try again.');
      // Reload to get correct order from database
      await loadHeroCards();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Loading hero cards...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">
          {isRTL ? 'إدارة قسم البطل' : 'Hero Section Management'}
        </h1>
        <div className="flex gap-3">
          <NeumorphicButton onClick={testDatabaseConnection} variant="secondary">
            {isRTL ? 'اختبار الاتصال' : 'Test Connection'}
          </NeumorphicButton>
          <NeumorphicButton onClick={handleCreate} variant="primary">
            <Plus className="w-5 h-5 mr-2" />
            {isRTL ? 'إضافة بطاقة جديدة' : 'Add New Card'}
          </NeumorphicButton>
        </div>
      </div>


      {/* Hero Cards List */}
      <div className="space-y-4">
        {heroCards.map((card, index) => (
          <NeumorphicCard key={card.id} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4 rtl:space-x-reverse">
                {/* Preview Image */}
                <div className="w-20 h-20 rounded-lg overflow-hidden">
                  <img
                    src={card.image}
                    alt={isRTL ? card.title_ar : card.title_en}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Card Info */}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {isRTL ? card.title_ar : card.title_en}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {isRTL ? card.subtitle_ar : card.subtitle_en}
                  </p>
                  <div className="flex items-center space-x-4 rtl:space-x-reverse mt-2">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      card.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {card.is_active ? (isRTL ? 'نشط' : 'Active') : (isRTL ? 'غير نشط' : 'Inactive')}
                    </span>
                    <span className="text-xs text-gray-500">
                      {isRTL ? 'الترتيب' : 'Order'}: {card.sort_order + 1}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <NeumorphicButton
                  onClick={() => handleToggleActive(card)}
                  variant="secondary"
                  size="sm"
                >
                  {card.is_active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </NeumorphicButton>

                <NeumorphicButton
                  onClick={() => handleMoveUp(index)}
                  variant="secondary"
                  size="sm"
                  disabled={index === 0}
                >
                  <ArrowUp className="w-4 h-4" />
                </NeumorphicButton>

                <NeumorphicButton
                  onClick={() => handleMoveDown(index)}
                  variant="secondary"
                  size="sm"
                  disabled={index === heroCards.length - 1}
                >
                  <ArrowDown className="w-4 h-4" />
                </NeumorphicButton>

                <NeumorphicButton
                  onClick={() => handleEdit(card)}
                  variant="secondary"
                  size="sm"
                >
                  <Edit className="w-4 h-4" />
                </NeumorphicButton>

                <NeumorphicButton
                  onClick={() => handleDelete(card.id!)}
                  variant="danger"
                  size="sm"
                >
                  <Trash2 className="w-4 h-4" />
                </NeumorphicButton>
              </div>
            </div>
          </NeumorphicCard>
        ))}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <NeumorphicCard className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    {editingCard ? (isRTL ? 'تعديل البطاقة' : 'Edit Card') : (isRTL ? 'إضافة بطاقة جديدة' : 'Add New Card')}
                  </h2>
                  {!editingCard && formData.cta_type === 'product' && (
                    <div className="flex items-center mt-2 space-x-2 rtl:space-x-reverse">
                      <Package className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-green-600 font-medium">
                        {isRTL ? 'بطاقة منتج - تم ملء البيانات تلقائياً' : 'Product Card - Auto-filled with product data'}
                      </span>
                    </div>
                  )}
                </div>
                <NeumorphicButton
                  onClick={() => setShowForm(false)}
                  variant="secondary"
                  size="sm"
                >
                  <X className="w-4 h-4" />
                </NeumorphicButton>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Arabic Content */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-700">
                    {isRTL ? 'المحتوى العربي' : 'Arabic Content'}
                  </h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isRTL ? 'العنوان' : 'Title'}
                    </label>
                    <input
                      type="text"
                      value={formData.title_ar}
                      onChange={(e) => setFormData({ ...formData, title_ar: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isRTL ? 'العنوان الفرعي' : 'Subtitle'}
                    </label>
                    <input
                      type="text"
                      value={formData.subtitle_ar}
                      onChange={(e) => setFormData({ ...formData, subtitle_ar: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isRTL ? 'الوصف' : 'Description'}
                    </label>
                    <textarea
                      value={formData.description_ar}
                      onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isRTL ? 'نص العرض' : 'Offer Text'}
                    </label>
                    <input
                      type="text"
                      value={formData.offer_ar}
                      onChange={(e) => setFormData({ ...formData, offer_ar: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isRTL ? 'نص الخصم' : 'Discount Text'}
                    </label>
                    <input
                      type="text"
                      value={formData.discount_ar}
                      onChange={(e) => setFormData({ ...formData, discount_ar: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isRTL ? 'ساعات العمل' : 'Hours (Optional)'}
                    </label>
                    <input
                      type="text"
                      value={formData.hours_ar || ''}
                      onChange={(e) => setFormData({ ...formData, hours_ar: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isRTL ? 'الموقع' : 'Location (Optional)'}
                    </label>
                    <input
                      type="text"
                      value={formData.location_ar || ''}
                      onChange={(e) => setFormData({ ...formData, location_ar: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* English Content */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-700">
                    {isRTL ? 'المحتوى الإنجليزي' : 'English Content'}
                  </h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      value={formData.title_en}
                      onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={formData.subtitle_en}
                      onChange={(e) => setFormData({ ...formData, subtitle_en: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      value={formData.description_en}
                      onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Offer Text
                    </label>
                    <input
                      type="text"
                      value={formData.offer_en}
                      onChange={(e) => setFormData({ ...formData, offer_en: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Discount Text
                    </label>
                    <input
                      type="text"
                      value={formData.discount_en}
                      onChange={(e) => setFormData({ ...formData, discount_en: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Hours (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.hours_en || ''}
                      onChange={(e) => setFormData({ ...formData, hours_en: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.location_en || ''}
                      onChange={(e) => setFormData({ ...formData, location_en: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Product Selection */}
              <div className="mt-6 space-y-4">
                <h3 className="text-lg font-semibold text-gray-700">
                  {isRTL ? 'ربط المنتج' : 'Product Association'}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isRTL ? 'نوع الإجراء' : 'Call-to-Action Type'}
                    </label>
                    <select
                      value={formData.cta_type || 'general'}
                      onChange={(e) => setFormData({ ...formData, cta_type: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="general">{isRTL ? 'عام (تسوق الآن)' : 'General (Shop Now)'}</option>
                      <option value="product">{isRTL ? 'منتج محدد' : 'Specific Product'}</option>
                      <option value="category">{isRTL ? 'فئة منتجات' : 'Product Category'}</option>
                    </select>
                  </div>

                  {formData.cta_type === 'product' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {isRTL ? 'المنتج المختار' : 'Selected Product'}
                      </label>
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        <NeumorphicButton
                          onClick={() => setShowProductSelector(true)}
                          variant="secondary"
                          size="sm"
                        >
                          <Package className="w-4 h-4 mr-2" />
                          {selectedProduct ? (isRTL ? 'تغيير المنتج' : 'Change Product') : (isRTL ? 'اختيار منتج' : 'Select Product')}
                        </NeumorphicButton>
                        {selectedProduct && (
                          <span className="text-sm text-gray-600">
                            {isRTL ? selectedProduct.name_ar : selectedProduct.name_en}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {formData.cta_type === 'product' && selectedProduct && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-blue-50 rounded-lg">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {isRTL ? 'السعر الأصلي' : 'Original Price'}
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.original_price || ''}
                        onChange={(e) => setFormData({ ...formData, original_price: parseFloat(e.target.value) || 0 })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {isRTL ? 'نسبة الخصم (%)' : 'Discount Percentage (%)'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        value={formData.discount_percentage || ''}
                        onChange={(e) => handleDiscountChange(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {isRTL ? 'السعر بعد الخصم' : 'Special Price'}
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.special_price || ''}
                        onChange={(e) => setFormData({ ...formData, special_price: parseFloat(e.target.value) || 0 })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.show_add_to_cart || false}
                          onChange={(e) => setFormData({ ...formData, show_add_to_cart: e.target.checked })}
                          className="mr-2 rtl:mr-0 rtl:ml-2"
                        />
                        <span className="text-sm text-gray-700">
                          {isRTL ? 'إظهار زر إضافة إلى السلة' : 'Show Add to Cart button'}
                        </span>
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* Image and Styling */}
              <div className="mt-6 space-y-4">
                <h3 className="text-lg font-semibold text-gray-700">
                  {isRTL ? 'الصورة والتنسيق' : 'Image & Styling'}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isRTL ? 'صورة المنتج' : 'Product Image'}
                    </label>
                    <ImageUpload
                      onImageUpload={(url) => setFormData({ ...formData, image: url })}
                      currentImage={formData.image}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isRTL ? 'خلفية متدرجة' : 'Background Gradient'}
                    </label>
                    <select
                      value={formData.background_color}
                      onChange={(e) => setFormData({ ...formData, background_color: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {backgroundColors.map((color) => (
                        <option key={color.value} value={color.value}>
                          {color.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isRTL ? 'لون التمييز' : 'Accent Color'}
                    </label>
                    <select
                      value={formData.accent_color}
                      onChange={(e) => setFormData({ ...formData, accent_color: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {accentColors.map((color) => (
                        <option key={color.value} value={color.value}>
                          {color.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isRTL ? 'التقييم' : 'Rating (Optional)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="5"
                      step="0.1"
                      value={formData.rating || ''}
                      onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isRTL ? 'عدد المراجعات' : 'Reviews Count (Optional)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.reviews || ''}
                      onChange={(e) => setFormData({ ...formData, reviews: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="flex items-center space-x-4 rtl:space-x-reverse">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                        className="mr-2 rtl:mr-0 rtl:ml-2"
                      />
                      <span className="text-sm text-gray-700">
                        {isRTL ? 'نشط' : 'Active'}
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-4 rtl:space-x-reverse mt-6">
                <NeumorphicButton
                  onClick={() => setShowForm(false)}
                  variant="secondary"
                >
                  {isRTL ? 'إلغاء' : 'Cancel'}
                </NeumorphicButton>
                <NeumorphicButton
                  onClick={handleSave}
                  variant="primary"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isRTL ? 'حفظ' : 'Save'}
                </NeumorphicButton>
              </div>
            </div>
          </NeumorphicCard>
        </div>
      )}

      {/* Type Selector Modal */}
      {showTypeSelector ? (
        <HeroCardTypeSelector
          onSelectType={handleTypeSelection}
          onClose={() => setShowTypeSelector(false)}
        />
      ) : null}

      {/* Product Selector Modal */}
      {showProductSelector && (
        <ProductSelector
          selectedProductId={formData.product_id}
          onProductSelect={handleProductSelect}
          onClose={() => setShowProductSelector(false)}
        />
      )}

    </div>
  );
};

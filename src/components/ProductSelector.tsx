import React, { useState, useEffect } from 'react';
import { Search, ShoppingCart, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { NeumorphicButton } from './NeumorphicButton';
import { NeumorphicCard } from './NeumorphicCard';
import { Product } from '../types/Product';

interface ProductSelectorProps {
  selectedProductId?: string;
  onProductSelect: (product: Product | null) => void;
  onClose: () => void;
}

export const ProductSelector: React.FC<ProductSelectorProps> = ({
  selectedProductId,
  onProductSelect,
  onClose,
}) => {
  const { language, isRTL } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Helper function to get auth token
  const getAuthToken = async () => {
    const { supabase } = await import('../lib/supabase');
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token;
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      
      // First try direct Supabase client approach
      try {
        console.log('🎯 Loading products for selector...');
        const { supabase } = await import('../lib/supabase');
        
        const { data: productsData, error } = await supabase
          .from('products')
          .select('*')
          .eq('in_stock', true)
          .order('name_en', { ascending: true });

        if (error) {
          console.log('❌ Direct database error:', error);
          throw error;
        }

        if (productsData) {
          console.log('✅ Found products via direct connection:', productsData.length);
          setProducts(productsData);
          return;
        }
      } catch (dbError) {
        console.log('❌ Direct database connection failed, trying API fallback:', dbError);
        
        // Fallback to API approach
        const token = await getAuthToken();
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/product-management`,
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
          setProducts(result.products.filter((p: Product) => p.in_stock));
        } else {
          console.error('Error loading products:', result.error);
        }
      }
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = searchTerm === '' || 
      product.name_en.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.name_ar.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];

  const handleProductSelect = (product: Product) => {
    onProductSelect(product);
    onClose();
  };

  const handleClearSelection = () => {
    onProductSelect(null);
    onClose();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
        <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-xl">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-xl text-gray-600">
              {isRTL ? 'جاري تحميل المنتجات...' : 'Loading products...'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
      <div className="w-full max-w-6xl max-h-[90vh] overflow-hidden bg-white rounded-lg shadow-xl">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              {isRTL ? 'اختيار منتج للعرض الخاص' : 'Select Product for Special Offer'}
            </h2>
            <NeumorphicButton
              onClick={onClose}
              variant="secondary"
              size="sm"
            >
              <X className="w-4 h-4" />
            </NeumorphicButton>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder={isRTL ? 'البحث عن المنتجات...' : 'Search products...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">{isRTL ? 'جميع الفئات' : 'All Categories'}</option>
              {categories.slice(1).map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Clear Selection Button */}
          <div className="mb-4">
            <NeumorphicButton
              onClick={handleClearSelection}
              variant="secondary"
              size="sm"
            >
              <X className="w-4 h-4 mr-2" />
              {isRTL ? 'إزالة التحديد' : 'Clear Selection'}
            </NeumorphicButton>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className={`p-4 cursor-pointer transition-all duration-200 rounded-lg border-2 ${
                  selectedProductId === product.id
                    ? 'ring-2 ring-blue-500 bg-blue-50 border-blue-200'
                    : 'hover:bg-gray-50 border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleProductSelect(product)}
              >
                <div className="flex items-center space-x-4 rtl:space-x-reverse">
                  <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={product.image}
                      alt={isRTL ? product.name_ar : product.name_en}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-800 truncate">
                      {isRTL ? product.name_ar : product.name_en}
                    </h3>
                    <p className="text-sm text-gray-600 truncate">
                      {isRTL ? product.description_ar : product.description_en}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-lg font-bold text-blue-600">
                        ${product.price.toFixed(2)}
                      </span>
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        <span className="text-sm text-gray-500">
                          {product.category}
                        </span>
                        <ShoppingCart className="w-4 h-4 text-gray-400" />
                      </div>
                    </div>
                    <div className="mt-1">
                      <span className="text-xs text-green-600">
                        {isRTL ? 'متوفر' : 'In Stock'} ({product.stock_quantity})
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">
                {isRTL ? 'لم يتم العثور على منتجات' : 'No products found'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

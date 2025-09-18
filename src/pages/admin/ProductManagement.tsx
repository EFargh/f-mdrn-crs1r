import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  Filter,
  X,
  PlusCircle
} from 'lucide-react';
import { Product, ProductRow, productRowToProduct, productToProductRow } from '../../types/Product';
import { supabase } from '../../lib/supabase';
import { useLanguage } from '../../contexts/LanguageContext';
import { NeumorphicCard } from '../../components/NeumorphicCard';
import { NeumorphicButton } from '../../components/NeumorphicButton';
import { ImageUpload } from '../../components/ImageUpload';

export const ProductManagement: React.FC = () => {
  const { language, isRTL, t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Load products and categories from Supabase
  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading products:', error);
        return;
      }

      if (data) {
        const productsData = data.map(productRowToProduct);
        setProducts(productsData);
      }
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    setLoadingCategories(true);
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name_en', { ascending: true });

      if (error) {
        console.error('Error loading categories:', error);
        return;
      }

      if (data) {
        setCategories(data);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setLoadingCategories(false);
    }
  };

  const filterCategories = [
    { key: 'all', label: isRTL ? 'جميع الفئات' : 'All Categories' },
    ...categories.map(cat => ({ 
      key: cat.id, 
      label: language === 'ar' ? cat.name_ar : cat.name_en 
    }))
  ];

  const filteredProducts = products.filter(product => {
    const matchesSearch = searchQuery === '' || 
      product.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.name_en.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleDeleteProduct = (productId: string) => {
    if (window.confirm(isRTL ? 'هل أنت متأكد من حذف هذا المنتج؟' : 'Are you sure you want to delete this product?')) {
      deleteProduct(productId);
    }
  };

  const deleteProduct = async (productId: string) => {
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) {
        console.error('Error deleting product:', error);
        alert(isRTL ? 'حدث خطأ أثناء حذف المنتج' : 'Error deleting product');
        return;
      }

      // Remove from local state
      setProducts(prev => prev.filter(p => p.id !== productId));
    } catch (error) {
      console.error('Error deleting product:', error);
      alert(isRTL ? 'حدث خطأ أثناء حذف المنتج' : 'Error deleting product');
    }
  };

  const ProductForm: React.FC<{ product?: Product; onClose: () => void }> = ({ product, onClose }) => {
    const [submitting, setSubmitting] = useState(false);
    const [showAddCategory, setShowAddCategory] = useState(false);
    const [newCategoryData, setNewCategoryData] = useState({
      name_ar: '',
      name_en: ''
    });
    const [formData, setFormData] = useState({
      name_ar: product?.name_ar || '',
      name_en: product?.name_en || '',
      description_ar: product?.description_ar || '',
      description_en: product?.description_en || '',
      price: product?.price || 0,
      image: product?.image || '',
      category: product?.category || (categories.length > 0 ? categories[0].id : ''),
      rating: product?.rating || 4.5,
      reviews: product?.reviews || 0,
      in_stock: product?.in_stock ?? true,
      stock_quantity: product?.stock_quantity || 0,
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      saveProduct();
    };

    const handleCreateCategory = async () => {
      if (!newCategoryData.name_ar.trim() || !newCategoryData.name_en.trim()) {
        alert(isRTL ? 'يرجى إدخال اسم الفئة بالعربية والإنجليزية' : 'Please enter both Arabic and English names');
        return;
      }

      try {
        // Get the proper access token from the current session
        const { data: { session } } = await supabase.auth.getSession();
        const accessToken = session?.access_token;

        if (!accessToken) {
          alert(isRTL ? 'يرجى تسجيل الدخول مرة أخرى' : 'Please log in again');
          return;
        }

        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/category-management/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify(newCategoryData),
        });

        const result = await response.json();
        
        if (result.success) {
          // Reload categories
          await loadCategories();
          // Set the newly created category as selected
          setFormData(prev => ({
            ...prev,
            category: result.category.id
          }));
          // Reset form and close modal
          setNewCategoryData({ name_ar: '', name_en: '' });
          setShowAddCategory(false);
          alert(result.message);
        } else {
          alert(result.error || (isRTL ? 'حدث خطأ' : 'An error occurred'));
        }
      } catch (error) {
        console.error('Error creating category:', error);
        alert(isRTL ? 'حدث خطأ أثناء إنشاء الفئة' : 'Error creating category');
      }
    };

    const saveProduct = async () => {
      setSubmitting(true);
      try {
        if (product) {
          // Update existing product
          const { data, error } = await supabase
            .from('products')
            .update({
              name_ar: formData.name_ar,
              name_en: formData.name_en,
              description_ar: formData.description_ar,
              description_en: formData.description_en,
              price: formData.price,
              image: formData.image,
              category: formData.category,
              rating: formData.rating,
              reviews: formData.reviews,
              in_stock: formData.in_stock,
              stock_quantity: formData.stock_quantity,
              updated_at: new Date().toISOString(),
            })
            .eq('id', product.id)
            .select()
            .single();

          if (error) {
            console.error('Error updating product:', error);
            alert(isRTL ? 'حدث خطأ أثناء تحديث المنتج' : 'Error updating product');
            return;
          }

          if (data) {
            const updatedProduct = productRowToProduct(data);
            setProducts(prev => prev.map(p => p.id === product.id ? updatedProduct : p));
          }
        } else {
          // Create new product
          const { data, error } = await supabase
            .from('products')
            .insert({
              name_ar: formData.name_ar,
              name_en: formData.name_en,
              description_ar: formData.description_ar,
              description_en: formData.description_en,
              price: formData.price,
              image: formData.image,
              category: formData.category,
              rating: formData.rating,
              reviews: formData.reviews,
              in_stock: formData.in_stock,
              stock_quantity: formData.stock_quantity,
            })
            .select()
            .single();

          if (error) {
            console.error('Error creating product:', error);
            alert(isRTL ? 'حدث خطأ أثناء إضافة المنتج' : 'Error creating product');
            return;
          }

          if (data) {
            const newProduct = productRowToProduct(data);
            setProducts(prev => [newProduct, ...prev]);
          }
        }

        onClose();
      } catch (error) {
        console.error('Error saving product:', error);
        alert(isRTL ? 'حدث خطأ أثناء حفظ المنتج' : 'Error saving product');
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
        <NeumorphicCard className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {product 
                  ? (isRTL ? 'تعديل المنتج' : 'Edit Product')
                  : (isRTL ? 'إضافة منتج جديد' : 'Add New Product')
                }
              </h2>
              <NeumorphicButton onClick={onClose} variant="secondary" size="sm">
                <X className="w-5 h-5" />
              </NeumorphicButton>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Product Names */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {isRTL ? 'اسم المنتج (عربي)' : 'Product Name (Arabic)'}
                  </label>
                  <NeumorphicCard inset className="p-1">
                    <input
                      type="text"
                      value={formData.name_ar}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        name_ar: e.target.value
                      }))}
                      required
                      className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                      placeholder={isRTL ? 'اسم المنتج بالعربية' : 'Product name in Arabic'}
                    />
                  </NeumorphicCard>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {isRTL ? 'اسم المنتج (إنجليزي)' : 'Product Name (English)'}
                  </label>
                  <NeumorphicCard inset className="p-1">
                    <input
                      type="text"
                      value={formData.name_en}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        name_en: e.target.value
                      }))}
                      required
                      className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                      placeholder={isRTL ? 'اسم المنتج بالإنجليزية' : 'Product name in English'}
                    />
                  </NeumorphicCard>
                </div>
              </div>

              {/* Descriptions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {isRTL ? 'الوصف (عربي)' : 'Description (Arabic)'}
                  </label>
                  <NeumorphicCard inset className="p-1">
                    <textarea
                      value={formData.description_ar}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        description_ar: e.target.value
                      }))}
                      required
                      rows={3}
                      className="w-full bg-transparent border-none outline-none text-gray-700 p-3 resize-none"
                      placeholder={isRTL ? 'وصف المنتج بالعربية' : 'Product description in Arabic'}
                    />
                  </NeumorphicCard>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {isRTL ? 'الوصف (إنجليزي)' : 'Description (English)'}
                  </label>
                  <NeumorphicCard inset className="p-1">
                    <textarea
                      value={formData.description_en}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        description_en: e.target.value
                      }))}
                      required
                      rows={3}
                      className="w-full bg-transparent border-none outline-none text-gray-700 p-3 resize-none"
                      placeholder={isRTL ? 'وصف المنتج بالإنجليزية' : 'Product description in English'}
                    />
                  </NeumorphicCard>
                </div>
              </div>

              {/* Price, Category, Stock */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {isRTL ? 'السعر (ريال)' : 'Price (SAR)'}
                  </label>
                  <NeumorphicCard inset className="p-1">
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        price: parseFloat(e.target.value) || 0
                      }))}
                      required
                      min="0"
                      step="0.01"
                      className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                      placeholder="0.00"
                    />
                  </NeumorphicCard>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {isRTL ? 'الفئة' : 'Category'}
                  </label>
                  <div className="flex space-x-2 rtl:space-x-reverse">
                    <NeumorphicCard inset className="p-1 flex-1">
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          category: e.target.value
                        }))}
                        className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                        disabled={loadingCategories}
                      >
                        {loadingCategories ? (
                          <option>{isRTL ? 'جاري التحميل...' : 'Loading...'}</option>
                        ) : categories.length === 0 ? (
                          <option>{isRTL ? 'لا توجد فئات' : 'No categories'}</option>
                        ) : (
                          categories.map(category => (
                            <option key={category.id} value={category.id}>
                              {language === 'ar' ? category.name_ar : category.name_en}
                            </option>
                          ))
                        )}
                      </select>
                    </NeumorphicCard>
                    <NeumorphicButton
                      type="button"
                      onClick={() => setShowAddCategory(true)}
                      variant="secondary"
                      size="sm"
                      disabled={submitting}
                      title={isRTL ? 'إضافة فئة جديدة' : 'Add new category'}
                    >
                      <PlusCircle className="w-4 h-4" />
                    </NeumorphicButton>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {isRTL ? 'متوفر' : 'In Stock'}
                  </label>
                  <NeumorphicCard inset className="p-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.in_stock}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          in_stock: e.target.checked
                        }))}
                        className="mr-2"
                      />
                      <span className="text-gray-700">
                        {isRTL ? 'المنتج متوفر' : 'Product available'}
                      </span>
                    </label>
                  </NeumorphicCard>
                </div>
              </div>

              {/* Stock Quantity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {isRTL ? 'الكمية المتوفرة' : 'Stock Quantity'}
                </label>
                <NeumorphicCard inset className="p-1">
                  <input
                    type="number"
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      stock_quantity: parseInt(e.target.value) || 0,
                      in_stock: parseInt(e.target.value) > 0
                    }))}
                    required
                    min="0"
                    className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                    placeholder="0"
                  />
                </NeumorphicCard>
              </div>

              {/* Product Image Upload */}
              <ImageUpload
                label={isRTL ? 'صورة المنتج' : 'Product Image'}
                currentImageUrl={formData.image}
                onImageUpload={(url) => setFormData(prev => ({
                  ...prev,
                  image: url
                }))}
                folder="products"
                disabled={submitting}
              />

              {/* Submit Buttons */}
              <div className="flex space-x-4 rtl:space-x-reverse">
                <NeumorphicButton
                  type="submit"
                  loading={submitting}
                  variant="success"
                  className="flex-1"
                >
                  {product 
                    ? (isRTL ? 'تحديث المنتج' : 'Update Product')
                    : (isRTL ? 'إضافة المنتج' : 'Add Product')
                  }
                </NeumorphicButton>
                <NeumorphicButton
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  variant="secondary"
                  className="flex-1"
                >
                  {isRTL ? 'إلغاء' : 'Cancel'}
                </NeumorphicButton>
              </div>
            </form>

            {/* Add Category Modal */}
            {showAddCategory && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                <NeumorphicCard className="w-full max-w-md">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-bold text-gray-800">
                        {isRTL ? 'إضافة فئة جديدة' : 'Add New Category'}
                      </h3>
                      <NeumorphicButton 
                        onClick={() => {
                          setShowAddCategory(false);
                          setNewCategoryData({ name_ar: '', name_en: '' });
                        }} 
                        variant="secondary" 
                        size="sm"
                      >
                        <X className="w-5 h-5" />
                      </NeumorphicButton>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {isRTL ? 'اسم الفئة (عربي)' : 'Category Name (Arabic)'}
                        </label>
                        <NeumorphicCard inset className="p-1">
                          <input
                            type="text"
                            value={newCategoryData.name_ar}
                            onChange={(e) => setNewCategoryData(prev => ({
                              ...prev,
                              name_ar: e.target.value
                            }))}
                            className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                            placeholder={isRTL ? 'اسم الفئة بالعربية' : 'Category name in Arabic'}
                            dir="rtl"
                          />
                        </NeumorphicCard>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {isRTL ? 'اسم الفئة (إنجليزي)' : 'Category Name (English)'}
                        </label>
                        <NeumorphicCard inset className="p-1">
                          <input
                            type="text"
                            value={newCategoryData.name_en}
                            onChange={(e) => setNewCategoryData(prev => ({
                              ...prev,
                              name_en: e.target.value
                            }))}
                            className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                            placeholder={isRTL ? 'اسم الفئة بالإنجليزية' : 'Category name in English'}
                            dir="ltr"
                          />
                        </NeumorphicCard>
                      </div>

                      <div className="flex space-x-4 rtl:space-x-reverse pt-4">
                        <NeumorphicButton
                          onClick={handleCreateCategory}
                          variant="success"
                          className="flex-1"
                          disabled={!newCategoryData.name_ar.trim() || !newCategoryData.name_en.trim()}
                        >
                          {isRTL ? 'إضافة الفئة' : 'Add Category'}
                        </NeumorphicButton>
                        <NeumorphicButton
                          onClick={() => {
                            setShowAddCategory(false);
                            setNewCategoryData({ name_ar: '', name_en: '' });
                          }}
                          variant="secondary"
                          className="flex-1"
                        >
                          {isRTL ? 'إلغاء' : 'Cancel'}
                        </NeumorphicButton>
                      </div>
                    </div>
                  </div>
                </NeumorphicCard>
              </div>
            )}
          </div>
        </NeumorphicCard>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {isRTL ? 'إدارة المنتجات' : 'Product Management'}
          </h1>
          <p className="text-gray-600">
            {isRTL ? 'إدارة وتحرير منتجات المتجر' : 'Manage and edit store products'}
          </p>
        </div>
        <NeumorphicButton
          onClick={() => setShowAddForm(true)}
          variant="success"
          className="flex items-center space-x-2 rtl:space-x-reverse"
        >
          <Plus className="w-5 h-5" />
          <span>{isRTL ? 'إضافة منتج' : 'Add Product'}</span>
        </NeumorphicButton>
      </div>

      {/* Filters */}
      <NeumorphicCard className="p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <NeumorphicCard inset className="p-1">
              <div className="flex items-center">
                <Search className={`w-5 h-5 text-gray-400 ${isRTL ? 'mr-3' : 'ml-3'}`} />
                <input
                  type="text"
                  placeholder={isRTL ? 'البحث في المنتجات...' : 'Search products...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`flex-1 bg-transparent border-none outline-none text-gray-700 ${isRTL ? 'text-right mr-3' : 'text-left ml-3'}`}
                />
              </div>
            </NeumorphicCard>
          </div>

          {/* Category Filter */}
          <div className="md:w-48">
            <NeumorphicCard inset className="p-1">
              <div className="flex items-center">
                <Filter className={`w-5 h-5 text-gray-400 ${isRTL ? 'mr-3' : 'ml-3'}`} />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className={`flex-1 bg-transparent border-none outline-none text-gray-700 ${isRTL ? 'text-right mr-3' : 'text-left ml-3'}`}
                >
                  {filterCategories.map(category => (
                    <option key={category.key} value={category.key}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>
            </NeumorphicCard>
          </div>
        </div>
      </NeumorphicCard>

      {/* Products Table */}
      {loading ? (
        <NeumorphicCard className="p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('common.loading')}</p>
        </NeumorphicCard>
      ) : (
      <NeumorphicCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                  {isRTL ? 'المنتج' : 'Product'}
                </th>
                <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                  {isRTL ? 'الفئة' : 'Category'}
                </th>
                <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                  {isRTL ? 'السعر' : 'Price'}
                </th>
                <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                  {isRTL ? 'الحالة' : 'Status'}
                </th>
                <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                  {isRTL ? 'الإجراءات' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-4 rtl:space-x-reverse">
                      <NeumorphicCard className="w-12 h-12 overflow-hidden flex-shrink-0" inset>
                        <img
                          src={product.image}
                          alt={language === 'ar' ? product.name_ar : product.name_en}
                          className="w-full h-full object-cover"
                        />
                      </NeumorphicCard>
                      <div>
                        <p className="font-medium text-gray-800">
                          {language === 'ar' ? product.name_ar : product.name_en}
                        </p>
                        <p className="text-sm text-gray-600 line-clamp-1">
                          {language === 'ar' ? product.description_ar : product.description_en}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-700">
                    {(() => {
                      const category = categories.find(cat => cat.id === product.category);
                      return category 
                        ? (language === 'ar' ? category.name_ar : category.name_en)
                        : product.category;
                    })()}
                  </td>
                  <td className="px-6 py-4 text-gray-700 font-medium">
                    {product.price} {t('common.currency')}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      product.in_stock
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {product.in_stock 
                        ? (isRTL ? 'متوفر' : 'In Stock')
                        : (isRTL ? 'غير متوفر' : 'Out of Stock')
                      }
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                      <NeumorphicButton
                        onClick={() => setEditingProduct(product)}
                        variant="secondary"
                        size="sm"
                      >
                        <Edit className="w-4 h-4" />
                      </NeumorphicButton>
                      <NeumorphicButton
                        onClick={() => handleDeleteProduct(product.id)}
                        variant="danger"
                        size="sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </NeumorphicButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </NeumorphicCard>
      )}

      {/* Add/Edit Product Form */}
      {showAddForm && (
        <ProductForm onClose={() => setShowAddForm(false)} />
      )}
      
      {editingProduct && (
        <ProductForm 
          product={editingProduct} 
          onClose={() => setEditingProduct(null)} 
        />
      )}
    </div>
  );
};
import React, { useState } from 'react';
import { useEffect } from 'react';
import { Save, Globe, Palette, Bell, Shield, MessageCircle, Trash2, ShoppingCart } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { supabase } from '../../lib/supabase';
import { NeumorphicCard } from '../../components/NeumorphicCard';
import { NeumorphicButton } from '../../components/NeumorphicButton';
import { ImageUpload } from '../../components/ImageUpload';

export const StoreSettings: React.FC = () => {
  const { isRTL, t, loadStoreSettings } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [categoryForm, setCategoryForm] = useState({
    name_ar: '',
    name_en: '',
  });
  const [settings, setSettings] = useState({
    // Store Information
    storeName: { ar: 'متجري', en: 'MyStore' },
    storeDescription: { 
      ar: 'متجر إلكتروني متميز يقدم أفضل المنتجات',
      en: 'Premium e-commerce store offering the best products'
    },
    storeEmail: 'info@mystore.com',
    storePhone: '+966 50 123 4567',
    storeAddress: {
      ar: 'الرياض، المملكة العربية السعودية',
      en: 'Riyadh, Saudi Arabia'
    },
    
    // Currency & Language
    defaultCurrency: 'SAR',
    defaultLanguage: 'ar',
    supportedLanguages: ['ar', 'en'],
    
    // Appearance
    primaryColor: '#3B82F6',
    secondaryColor: '#10B981',
    logoUrl: '',
    faviconUrl: '',
    
    // Notifications
    emailNotifications: true,
    smsNotifications: false,
    orderNotifications: true,
    inventoryAlerts: true,
    
    // Security
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordPolicy: 'medium',
    
    // Shipping
    freeShippingThreshold: 200,
    shippingCost: 25,
    expressShippingCost: 50,
    
    // Tax
    taxRate: 15,
    taxIncluded: true,
    
    // WhatsApp
    whatsappNumber: '',
    
    // Checkout Options
    enableStandardCheckout: true,
    enableWhatsappCheckout: true,
    
    // Language Options
    enableEnglishLanguage: true,
  });

  useEffect(() => {
    loadSettings();
    loadCategories();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('store_settings')
        .select('key, value');

      if (error) {
        console.error('Error loading settings:', error);
        return;
      }

      if (data) {
        const settingsMap: any = {};
        data.forEach(item => {
          settingsMap[item.key] = item.value;
        });

        setSettings(prev => ({
          ...prev,
          storeName: settingsMap.store_name || prev.storeName,
          storeDescription: settingsMap.store_description || prev.storeDescription,
          storeEmail: settingsMap.store_email || prev.storeEmail,
          storePhone: settingsMap.store_phone || prev.storePhone,
          storeAddress: settingsMap.store_address || prev.storeAddress,
          defaultCurrency: settingsMap.default_currency || prev.defaultCurrency,
          defaultLanguage: settingsMap.default_language || prev.defaultLanguage,
          primaryColor: settingsMap.primary_color || prev.primaryColor,
          secondaryColor: settingsMap.secondary_color || prev.secondaryColor,
          logoUrl: settingsMap.logo_url || prev.logoUrl,
          emailNotifications: settingsMap.email_notifications ?? prev.emailNotifications,
          smsNotifications: settingsMap.sms_notifications ?? prev.smsNotifications,
          orderNotifications: settingsMap.order_notifications ?? prev.orderNotifications,
          inventoryAlerts: settingsMap.inventory_alerts ?? prev.inventoryAlerts,
          freeShippingThreshold: settingsMap.free_shipping_threshold || prev.freeShippingThreshold,
          shippingCost: settingsMap.shipping_cost || prev.shippingCost,
          expressShippingCost: settingsMap.express_shipping_cost || prev.expressShippingCost,
          taxRate: settingsMap.tax_rate || prev.taxRate,
          taxIncluded: settingsMap.tax_included ?? prev.taxIncluded,
          whatsappNumber: settingsMap.whatsapp_number || prev.whatsappNumber,
          enableStandardCheckout: settingsMap.enable_standard_checkout ?? prev.enableStandardCheckout,
          enableWhatsappCheckout: settingsMap.enable_whatsapp_checkout ?? prev.enableWhatsappCheckout,
        }));

        if (settingsMap.enable_english_language !== undefined) {
          setEnableEnglishLanguage(settingsMap.enable_english_language);
        }
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    setLoadingCategories(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/category-management`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const result = await response.json();
      
      if (result.success) {
        setCategories(result.categories || []);
      } else {
        console.error('Error loading categories:', result.error);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setLoadingCategories(false);
    }
  };

  const handleInputChange = (section: string, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [field]: value
      }
    }));
  };

  const handleDirectChange = (field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    // Validate WhatsApp number format if provided
    if (settings.whatsappNumber && settings.whatsappNumber.trim()) {
      const whatsappRegex = /^\+[1-9]\d{1,14}$/;
      if (!whatsappRegex.test(settings.whatsappNumber.trim())) {
        alert(isRTL 
          ? 'رقم الواتساب غير صحيح. يجب أن يبدأ بـ + متبوعاً برمز الدولة ورقم الهاتف (مثال: +966501234567)'
          : 'Invalid WhatsApp number format. Must start with + followed by country code and phone number (e.g., +966501234567)'
        );
        return;
      }
    }

    // Show confirmation dialog
    const confirmMessage = isRTL 
      ? 'هل أنت متأكد من حفظ هذه الإعدادات؟'
      : 'Are you sure you want to save these settings?';
    
    if (!window.confirm(confirmMessage)) {
      return;
    }

    setSaving(true);
    try {
      const settingsToSave = [
        { key: 'store_name', value: settings.storeName },
        { key: 'store_description', value: settings.storeDescription },
        { key: 'store_email', value: settings.storeEmail },
        { key: 'store_phone', value: settings.storePhone },
        { key: 'store_address', value: settings.storeAddress },
        { key: 'default_currency', value: settings.defaultCurrency },
        { key: 'default_language', value: settings.defaultLanguage },
        { key: 'primary_color', value: settings.primaryColor },
        { key: 'secondary_color', value: settings.secondaryColor },
        { key: 'logo_url', value: settings.logoUrl },
        { key: 'email_notifications', value: settings.emailNotifications },
        { key: 'sms_notifications', value: settings.smsNotifications },
        { key: 'order_notifications', value: settings.orderNotifications },
        { key: 'inventory_alerts', value: settings.inventoryAlerts },
        { key: 'free_shipping_threshold', value: settings.freeShippingThreshold },
        { key: 'shipping_cost', value: settings.shippingCost },
        { key: 'express_shipping_cost', value: settings.expressShippingCost },
        { key: 'tax_rate', value: settings.taxRate },
        { key: 'tax_included', value: settings.taxIncluded },
        { key: 'whatsapp_number', value: settings.whatsappNumber },
        { key: 'enable_standard_checkout', value: settings.enableStandardCheckout },
        { key: 'enable_whatsapp_checkout', value: settings.enableWhatsappCheckout },
        { key: 'enable_english_language', value: settings.enableEnglishLanguage },
      ];

      // Use upsert to insert or update settings
      const { error } = await supabase
        .from('store_settings')
        .upsert(
          settingsToSave.map(setting => ({
            key: setting.key,
            value: setting.value,
            updated_at: new Date().toISOString(),
          })),
          { onConflict: 'key' }
        );

      if (error) {
        console.error('Error saving settings:', error);
        alert(isRTL ? 'حدث خطأ أثناء حفظ الإعدادات' : 'Error saving settings');
        return;
      }

      alert(isRTL ? 'تم حفظ الإعدادات بنجاح!' : 'Settings saved successfully!');
      
      // Reload store settings to apply changes immediately
      await loadStoreSettings();
      
      // Reload categories in case language settings changed
      await loadCategories();
    } catch (error) {
      console.error('Error saving settings:', error);
      alert(isRTL ? 'حدث خطأ أثناء حفظ الإعدادات' : 'Error saving settings');
    } finally {
      setSaving(false);
    }
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!categoryForm.name_ar.trim() || !categoryForm.name_en.trim()) {
      alert(isRTL ? 'يرجى إدخال الاسم بالعربية والإنجليزية' : 'Please enter both Arabic and English names');
      return;
    }

    try {
      const url = editingCategory 
        ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/category-management/update`
        : `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/category-management/create`;
      
      const method = editingCategory ? 'PUT' : 'POST';
      const body = editingCategory 
        ? { id: editingCategory.id, ...categoryForm }
        : categoryForm;

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify(body),
      });

      const result = await response.json();
      
      if (result.success) {
        alert(result.message);
        setCategoryForm({ name_ar: '', name_en: '' });
        setEditingCategory(null);
        setShowAddCategory(false);
        await loadCategories();
      } else {
        alert(result.error || (isRTL ? 'حدث خطأ' : 'An error occurred'));
      }
    } catch (error) {
      console.error('Error saving category:', error);
      alert(isRTL ? 'حدث خطأ أثناء حفظ الفئة' : 'Error saving category');
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (!window.confirm(isRTL ? 'هل أنت متأكد من حذف هذه الفئة؟' : 'Are you sure you want to delete this category?')) {
      return;
    }

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/category-management/delete`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({ id: categoryId }),
        }
      );

      const result = await response.json();
      
      if (result.success) {
        alert(result.message);
        await loadCategories();
      } else {
        alert(result.error || (isRTL ? 'حدث خطأ' : 'An error occurred'));
      }
    } catch (error) {
      console.error('Error deleting category:', error);
      alert(isRTL ? 'حدث خطأ أثناء حذف الفئة' : 'Error deleting category');
    }
  };

  const startEditCategory = (category: any) => {
    setEditingCategory(category);
    setCategoryForm({
      name_ar: category.name_ar,
      name_en: category.name_en,
    });
    setShowAddCategory(true);
  };

  const cancelCategoryEdit = () => {
    setEditingCategory(null);
    setCategoryForm({ name_ar: '', name_en: '' });
    setShowAddCategory(false);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <NeumorphicCard className="p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('common.loading')}</p>
        </NeumorphicCard>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {isRTL ? 'إعدادات المتجر' : 'Store Settings'}
          </h1>
          <p className="text-gray-600">
            {isRTL ? 'تخصيص وإدارة إعدادات متجرك' : 'Customize and manage your store settings'}
          </p>
        </div>
        <NeumorphicButton
          onClick={handleSave}
          loading={saving}
          variant="success"
          className="flex items-center space-x-2 rtl:space-x-reverse"
        >
          <Save className="w-5 h-5" />
          <span>{isRTL ? 'حفظ الإعدادات' : 'Save Settings'}</span>
        </NeumorphicButton>
      </div>

      {/* Store Information */}
      <NeumorphicCard className="p-6">
        <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
          <NeumorphicCard className="p-2 bg-blue-50" inset>
            <Globe className="w-5 h-5 text-blue-600" />
          </NeumorphicCard>
          <h2 className="text-xl font-bold text-gray-800">
            {isRTL ? 'معلومات المتجر' : 'Store Information'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'اسم المتجر (عربي)' : 'Store Name (Arabic)'}
            </label>
            <NeumorphicCard inset className="p-1">
              <input
                type="text"
                value={settings.storeName.ar}
                onChange={(e) => handleInputChange('storeName', 'ar', e.target.value)}
                className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
              />
            </NeumorphicCard>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'اسم المتجر (إنجليزي)' : 'Store Name (English)'}
            </label>
            <NeumorphicCard inset className="p-1">
              <input
                type="text"
                value={settings.storeName.en}
                onChange={(e) => handleInputChange('storeName', 'en', e.target.value)}
                className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
              />
            </NeumorphicCard>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'وصف المتجر (عربي)' : 'Store Description (Arabic)'}
            </label>
            <NeumorphicCard inset className="p-1">
              <textarea
                value={settings.storeDescription.ar}
                onChange={(e) => handleInputChange('storeDescription', 'ar', e.target.value)}
                rows={3}
                className="w-full bg-transparent border-none outline-none text-gray-700 p-3 resize-none"
              />
            </NeumorphicCard>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'وصف المتجر (إنجليزي)' : 'Store Description (English)'}
            </label>
            <NeumorphicCard inset className="p-1">
              <textarea
                value={settings.storeDescription.en}
                onChange={(e) => handleInputChange('storeDescription', 'en', e.target.value)}
                rows={3}
                className="w-full bg-transparent border-none outline-none text-gray-700 p-3 resize-none"
              />
            </NeumorphicCard>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'البريد الإلكتروني' : 'Email'}
            </label>
            <NeumorphicCard inset className="p-1">
              <input
                type="email"
                value={settings.storeEmail}
                onChange={(e) => handleDirectChange('storeEmail', e.target.value)}
                className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
              />
            </NeumorphicCard>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'رقم الهاتف' : 'Phone Number'}
            </label>
            <NeumorphicCard inset className="p-1">
              <input
                type="tel"
                value={settings.storePhone}
                onChange={(e) => handleDirectChange('storePhone', e.target.value)}
                className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
              />
            </NeumorphicCard>
          </div>
        </div>
      </NeumorphicCard>

      {/* Appearance Settings */}
      <NeumorphicCard className="p-6">
        <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
          <NeumorphicCard className="p-2 bg-purple-50" inset>
            <Palette className="w-5 h-5 text-purple-600" />
          </NeumorphicCard>
          <h2 className="text-xl font-bold text-gray-800">
            {isRTL ? 'إعدادات المظهر' : 'Appearance Settings'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'اللون الأساسي' : 'Primary Color'}
            </label>
            <NeumorphicCard inset className="p-1">
              <input
                type="color"
                value={settings.primaryColor}
                onChange={(e) => handleDirectChange('primaryColor', e.target.value)}
                className="w-full h-12 bg-transparent border-none outline-none"
              />
            </NeumorphicCard>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'اللون الثانوي' : 'Secondary Color'}
            </label>
            <NeumorphicCard inset className="p-1">
              <input
                type="color"
                value={settings.secondaryColor}
                onChange={(e) => handleDirectChange('secondaryColor', e.target.value)}
                className="w-full h-12 bg-transparent border-none outline-none"
              />
            </NeumorphicCard>
          </div>

          <div className="md:col-span-2">
            <ImageUpload
              label={isRTL ? 'شعار المتجر' : 'Store Logo'}
              currentImageUrl={settings.logoUrl}
              onImageUpload={(url) => handleDirectChange('logoUrl', url)}
              folder="logos"
              disabled={saving}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'العملة الافتراضية' : 'Default Currency'}
            </label>
            <NeumorphicCard inset className="p-1">
              <select
                value={settings.defaultCurrency}
                onChange={(e) => handleDirectChange('defaultCurrency', e.target.value)}
                className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
              >
                <option value="SAR">SAR - Saudi Riyal</option>
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
              </select>
            </NeumorphicCard>
          </div>
        </div>
      </NeumorphicCard>

      {/* Notifications */}
      <NeumorphicCard className="p-6">
        <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
          <NeumorphicCard className="p-2 bg-yellow-50" inset>
            <Bell className="w-5 h-5 text-yellow-600" />
          </NeumorphicCard>
          <h2 className="text-xl font-bold text-gray-800">
            {isRTL ? 'إعدادات الإشعارات' : 'Notification Settings'}
          </h2>
        </div>

        <div className="space-y-4">
          {[
            { key: 'emailNotifications', label: isRTL ? 'إشعارات البريد الإلكتروني' : 'Email Notifications' },
            { key: 'smsNotifications', label: isRTL ? 'إشعارات الرسائل النصية' : 'SMS Notifications' },
            { key: 'orderNotifications', label: isRTL ? 'إشعارات الطلبات' : 'Order Notifications' },
            { key: 'inventoryAlerts', label: isRTL ? 'تنبيهات المخزون' : 'Inventory Alerts' },
          ].map((item) => (
            <NeumorphicCard key={item.key} inset className="p-4">
              <label className="flex items-center justify-between">
                <span className="text-gray-700 font-medium">{item.label}</span>
                <input
                  type="checkbox"
                  checked={settings[item.key as keyof typeof settings] as boolean}
                  onChange={(e) => handleDirectChange(item.key, e.target.checked)}
                  className="w-5 h-5 text-blue-600"
                />
              </label>
            </NeumorphicCard>
          ))}
        </div>
      </NeumorphicCard>

      {/* WhatsApp Settings */}
      <NeumorphicCard className="p-6">
        <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
          <NeumorphicCard className="p-2 bg-green-50" inset>
            <MessageCircle className="w-5 h-5 text-green-600" />
          </NeumorphicCard>
          <h2 className="text-xl font-bold text-gray-800">
            {isRTL ? 'إعدادات الواتساب' : 'WhatsApp Settings'}
          </h2>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'رقم الواتساب التجاري' : 'WhatsApp Business Number'}
            </label>
            <p className="text-xs text-gray-500 mb-3">
              {isRTL 
                ? 'أدخل رقم الواتساب مع رمز الدولة (مثال: +966501234567)'
                : 'Enter WhatsApp number with country code (e.g., +966501234567)'
              }
            </p>
            <div className="flex space-x-2 rtl:space-x-reverse">
              <NeumorphicCard inset className="p-1 flex-1">
                <input
                  type="tel"
                  value={settings.whatsappNumber}
                  onChange={(e) => handleDirectChange('whatsappNumber', e.target.value)}
                  className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                  placeholder="+966501234567"
                  pattern="^\+[1-9]\d{1,14}$"
                />
              </NeumorphicCard>
              <NeumorphicButton
                onClick={() => handleDirectChange('whatsappNumber', '')}
                variant="danger"
                size="sm"
                className="flex items-center space-x-1 rtl:space-x-reverse"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {isRTL ? 'مسح' : 'Clear'}
                </span>
              </NeumorphicButton>
            </div>
            
            {/* Current Status */}
            <div className="mt-3">
              <NeumorphicCard inset className="p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    {isRTL ? 'الحالة:' : 'Status:'}
                  </span>
                  <span className={`text-sm font-medium ${
                    settings.whatsappNumber 
                      ? 'text-green-600' 
                      : 'text-gray-500'
                  }`}>
                    {settings.whatsappNumber 
                      ? (isRTL ? 'مُكوَّن' : 'Configured')
                      : (isRTL ? 'غير مُكوَّن' : 'Not Configured')
                    }
                  </span>
                </div>
                {settings.whatsappNumber && (
                  <div className="mt-2 pt-2 border-t border-gray-200">
                    <span className="text-xs text-gray-500">
                      {isRTL ? 'الرقم الحالي:' : 'Current Number:'} {settings.whatsappNumber}
                    </span>
                  </div>
                )}
              </NeumorphicCard>
            </div>
          </div>
        </div>
      </NeumorphicCard>

      {/* Checkout Options */}
      <NeumorphicCard className="p-6">
        <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
          <NeumorphicCard className="p-2 bg-blue-50" inset>
            <ShoppingCart className="w-5 h-5 text-blue-600" />
          </NeumorphicCard>
          <h2 className="text-xl font-bold text-gray-800">
            {isRTL ? 'خيارات الدفع' : 'Checkout Options'}
          </h2>
        </div>

        <div className="space-y-4">
          <NeumorphicCard inset className="p-4">
            <label className="flex items-center justify-between">
              <div>
                <span className="text-gray-700 font-medium">
                  {isRTL ? 'تفعيل الدفع العادي' : 'Enable Standard Checkout'}
                </span>
                <p className="text-sm text-gray-500 mt-1">
                  {isRTL 
                    ? 'السماح للعملاء بالدفع من خلال النظام العادي'
                    : 'Allow customers to checkout through the standard system'
                  }
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.enableStandardCheckout}
                onChange={(e) => handleDirectChange('enableStandardCheckout', e.target.checked)}
                className="w-5 h-5 text-blue-600"
              />
            </label>
          </NeumorphicCard>

          <NeumorphicCard inset className="p-4">
            <label className="flex items-center justify-between">
              <div>
                <span className="text-gray-700 font-medium">
                  {isRTL ? 'تفعيل الطلب عبر واتساب' : 'Enable WhatsApp Checkout'}
                </span>
                <p className="text-sm text-gray-500 mt-1">
                  {isRTL 
                    ? 'السماح للعملاء بالطلب مباشرة عبر واتساب'
                    : 'Allow customers to order directly through WhatsApp'
                  }
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.enableWhatsappCheckout}
                onChange={(e) => handleDirectChange('enableWhatsappCheckout', e.target.checked)}
                className="w-5 h-5 text-blue-600"
              />
            </label>
          </NeumorphicCard>

          <NeumorphicCard inset className="p-4">
            <label className="flex items-center justify-between">
              <div>
                <span className="text-gray-700 font-medium">
                  {isRTL ? 'إظهار زر اللغة الإنجليزية' : 'Show English Language Button'}
                </span>
                <p className="text-sm text-gray-500 mt-1">
                  {isRTL 
                    ? 'السماح للمستخدمين بالتبديل إلى اللغة الإنجليزية'
                    : 'Allow users to switch to English language'
                  }
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.enableEnglishLanguage}
                onChange={(e) => handleDirectChange('enableEnglishLanguage', e.target.checked)}
                className="w-5 h-5 text-blue-600"
              />
            </label>
          </NeumorphicCard>
        </div>
      </NeumorphicCard>

      {/* Shipping & Tax */}
      <NeumorphicCard className="p-6">
        <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
          <NeumorphicCard className="p-2 bg-green-50" inset>
            <Shield className="w-5 h-5 text-green-600" />
          </NeumorphicCard>
          <h2 className="text-xl font-bold text-gray-800">
            {isRTL ? 'الشحن والضرائب' : 'Shipping & Tax'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'حد الشحن المجاني (ريال)' : 'Free Shipping Threshold (SAR)'}
            </label>
            <NeumorphicCard inset className="p-1">
              <input
                type="number"
                value={settings.freeShippingThreshold}
                onChange={(e) => handleDirectChange('freeShippingThreshold', parseFloat(e.target.value))}
                className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                min="0"
              />
            </NeumorphicCard>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'تكلفة الشحن العادي (ريال)' : 'Standard Shipping Cost (SAR)'}
            </label>
            <NeumorphicCard inset className="p-1">
              <input
                type="number"
                value={settings.shippingCost}
                onChange={(e) => handleDirectChange('shippingCost', parseFloat(e.target.value))}
                className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                min="0"
              />
            </NeumorphicCard>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'تكلفة الشحن السريع (ريال)' : 'Express Shipping Cost (SAR)'}
            </label>
            <NeumorphicCard inset className="p-1">
              <input
                type="number"
                value={settings.expressShippingCost}
                onChange={(e) => handleDirectChange('expressShippingCost', parseFloat(e.target.value))}
                className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                min="0"
              />
            </NeumorphicCard>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {isRTL ? 'معدل الضريبة (%)' : 'Tax Rate (%)'}
            </label>
            <NeumorphicCard inset className="p-1">
              <input
                type="number"
                value={settings.taxRate}
                onChange={(e) => handleDirectChange('taxRate', parseFloat(e.target.value))}
                className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                min="0"
                max="100"
              />
            </NeumorphicCard>
          </div>
        </div>

        <div className="mt-4">
          <NeumorphicCard inset className="p-4">
            <label className="flex items-center justify-between">
              <span className="text-gray-700 font-medium">
                {isRTL ? 'الضريبة مشمولة في السعر' : 'Tax Included in Price'}
              </span>
              <input
                type="checkbox"
                checked={settings.taxIncluded}
                onChange={(e) => handleDirectChange('taxIncluded', e.target.checked)}
                className="w-5 h-5 text-blue-600"
              />
            </label>
          </NeumorphicCard>
        </div>
      </NeumorphicCard>
    </div>
  );
};
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useEffect } from 'react';
import { supabase } from '../lib/supabase';

export type Language = 'ar' | 'en';
export type Theme = 'light' | 'dark';
export type Currency = 'SAR' | 'USD' | 'EUR' | 'EGP';

interface StoreName {
  ar: string;
  en: string;
}

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  storeName: StoreName;
  whatsappNumber: string;
  enableStandardCheckout: boolean;
  enableWhatsappCheckout: boolean;
  enableEnglishLanguage: boolean;
  logoUrl: string;
  t: (path: string) => string;
  isRTL: boolean;
  loadStoreSettings: () => Promise<void>;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  ar: {
    nav: {
      home: 'الرئيسية',
      products: 'المنتجات',
      categories: 'الفئات',
      cart: 'العربة',
      profile: 'الملف الشخصي',
      login: 'تسجيل الدخول',
      register: 'إنشاء حساب',
      logout: 'تسجيل الخروج',
    },
    product: {
      addToCart: 'أضف للعربة',
      price: 'السعر',
      description: 'الوصف',
      category: 'الفئة',
      search: 'البحث...',
    },
    cart: {
      cartEmpty: 'العربة فارغة',
      total: 'المجموع',
      checkout: 'الدفع',
      remove: 'حذف',
      quantity: 'الكمية',
    },
    categories: {
      electronics: 'الإلكترونيات',
      clothing: 'الملابس',
      books: 'الكتب',
      home: 'المنزل',
    },
    auth: {
      email: 'البريد الإلكتروني',
      password: 'كلمة المرور',
      confirmPassword: 'تأكيد كلمة المرور',
      name: 'الاسم',
    },
    common: {
      currency: 'ر.س',
      welcome: 'مرحباً',
      save: 'حفظ',
      cancel: 'إلغاء',
      edit: 'تعديل',
      delete: 'حذف',
      loading: 'جاري التحميل...',
    },
  },
  en: {
    nav: {
      home: 'Home',
      products: 'Products',
      categories: 'Categories',
      cart: 'Cart',
      profile: 'Profile',
      login: 'Login',
      register: 'Register',
      logout: 'Logout',
    },
    product: {
      addToCart: 'Add to Cart',
      price: 'Price',
      description: 'Description',
      category: 'Category',
      search: 'Search...',
    },
    cart: {
      cartEmpty: 'Cart is empty',
      total: 'Total',
      checkout: 'Checkout',
      remove: 'Remove',
      quantity: 'Quantity',
    },
    categories: {
      electronics: 'Electronics',
      clothing: 'Clothing',
      books: 'Books',
      home: 'Home & Garden',
    },
    auth: {
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      name: 'Name',
    },
    common: {
      currency: 'SAR',
      welcome: 'Welcome',
      save: 'Save',
      cancel: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      loading: 'Loading...',
    },
  },
};

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('ar');
  const [currency, setCurrency] = useState<Currency>('SAR');
  const [storeName, setStoreName] = useState<StoreName>({
    ar: 'متجري',
    en: 'MyStore'
  });
  const [whatsappNumber, setWhatsappNumber] = useState<string>('');
  const [enableStandardCheckout, setEnableStandardCheckout] = useState<boolean>(true);
  const [enableWhatsappCheckout, setEnableWhatsappCheckout] = useState<boolean>(true);
  const [enableEnglishLanguage, setEnableEnglishLanguage] = useState<boolean>(true);
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme') as Theme;
      if (savedTheme) return savedTheme;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  // Load store settings from database on initial render
  useEffect(() => {
    loadStoreSettings();
  }, []);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const loadStoreSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('store_settings')
        .select('key, value')
        .in('key', ['default_language', 'default_currency', 'store_name', 'whatsapp_number', 'enable_standard_checkout', 'enable_whatsapp_checkout', 'enable_english_language', 'logo_url']);

      if (error) {
        console.error('Error loading store settings:', error);
        return;
      }

      if (data) {
        const settingsMap = data.reduce((acc, setting) => {
          acc[setting.key] = setting.value;
          return acc;
        }, {} as Record<string, any>);

        // Apply language
        if (settingsMap.default_language && ['ar', 'en'].includes(settingsMap.default_language)) {
          setLanguage(settingsMap.default_language as Language);
        }

        // Apply currency
        if (settingsMap.default_currency && ['SAR', 'USD', 'EUR', 'EGP'].includes(settingsMap.default_currency)) {
          setCurrency(settingsMap.default_currency as Currency);
        }

        // Apply store name
        if (settingsMap.store_name) {
          setStoreName(settingsMap.store_name);
        }

        // Apply WhatsApp number
        if (settingsMap.whatsapp_number) {
          setWhatsappNumber(settingsMap.whatsapp_number);
        }

        // Apply checkout options
        if (settingsMap.enable_standard_checkout !== undefined) {
          setEnableStandardCheckout(settingsMap.enable_standard_checkout);
        }

        if (settingsMap.enable_whatsapp_checkout !== undefined) {
          setEnableWhatsappCheckout(settingsMap.enable_whatsapp_checkout);
        }

        // Apply English language toggle
        if (settingsMap.enable_english_language !== undefined) {
          setEnableEnglishLanguage(settingsMap.enable_english_language);
        }

        // Apply logo URL
        if (settingsMap.logo_url) {
          setLogoUrl(settingsMap.logo_url);
        }
      }
    } catch (error) {
      console.error('Error loading store settings:', error);
    }
  };

  // Updated translator: supports dot-notation (e.g., "nav.home", "categories.books")
  const t = (path: string): string => {
    const keys = path.split('.');
    let current: any = translations[language];
    for (const key of keys) {
      current = current?.[key];
    }
    return current || path;
  };

  const isRTL = language === 'ar';

  const value = {
    language,
    setLanguage,
    theme,
    setTheme,
    currency,
    setCurrency,
    storeName,
    whatsappNumber,
    enableStandardCheckout,
    enableWhatsappCheckout,
    enableEnglishLanguage,
    logoUrl,
    t,
    isRTL,
    loadStoreSettings,
  };

  return (
    <LanguageContext.Provider value={value}>
      <div dir={isRTL ? 'rtl' : 'ltr'} className={`font-${language}`}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
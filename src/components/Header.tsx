import React, { useState } from 'react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, User, Menu, X, Globe, Sun, Moon, ChevronDown } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { NeumorphicButton } from './NeumorphicButton';
import { NeumorphicCard } from './NeumorphicCard';

interface HeaderProps {
  onCategoryChange: (category: string) => void;
  onShowCart: () => void;
  onShowAuth: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onCategoryChange,
  onShowCart,
  onShowAuth,
}) => {
  const { language, setLanguage, theme, setTheme, t, isRTL, storeName, enableEnglishLanguage, logoUrl } = useLanguage();
  const { totalItems } = useCart();
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [categories, setCategories] = useState<Array<{ key: string; label: string }>>([]);

  // Load categories
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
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
      
      if (result.success && result.categories) {
        const dynamicCategories = result.categories.map((category: any) => ({
          key: category.id,
          label: language === 'ar' ? category.name_ar : category.name_en,
        }));

        setCategories([
          { key: 'all', label: t('nav.products') },
          ...dynamicCategories,
        ]);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      // Fallback to default categories
      setCategories([
        { key: 'all', label: t('nav.products') },
        { key: 'electronics', label: t('categories.electronics') },
        { key: 'clothing', label: t('categories.clothing') },
        { key: 'books', label: t('categories.books') },
        { key: 'home', label: t('categories.home') },
      ]);
    }
  };

  // Handle scroll for sticky header behavior
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setIsUserDropdownOpen(false);
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar');
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <header className={`sticky top-0 z-50 bg-gray-100 transition-all duration-300 ${
      scrolled ? 'border-b border-gray-200 shadow-md' : ''
    }`}>
      <NeumorphicCard className={`mx-4 transition-all duration-300 ${
        scrolled ? 'my-1' : 'my-2'
      }`} hover={false}>
        <div className={`px-6 transition-all duration-300 ${
          scrolled ? 'py-2' : 'py-4'
        }`}>
          {/* Top Navigation */}
          <div className="flex items-center justify-between mb-4">
            {/* Logo */}
            <div className="flex items-center space-x-3 rtl:space-x-reverse">
              <NeumorphicCard className="p-3" hover={false} inset>
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={isRTL ? storeName.ar : storeName.en}
                    className="w-8 h-8 object-contain"
                  />
                ) : (
                  <ShoppingCart className="w-8 h-8 text-blue-600" />
                )}
              </NeumorphicCard>
              <h1 className="text-2xl font-bold text-gray-800">
                {isRTL ? storeName.ar : storeName.en}
              </h1>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-6 rtl:space-x-reverse">
              {categories.map((category) => (
                <button
                  key={category.key}
                  onClick={() => onCategoryChange(category.key)}
                  className="text-gray-600 hover:text-gray-800 transition-colors duration-200"
                >
                  {category.label}
                </button>
              ))}
            </nav>

            {/* Right Actions - Desktop Only */}
            <div className="hidden lg:flex items-center space-x-4 rtl:space-x-reverse">
              {/* Theme Toggle */}
              <NeumorphicButton
                onClick={toggleTheme}
                variant="secondary"
                size="sm"
                className="flex items-center space-x-2 rtl:space-x-reverse"
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </NeumorphicButton>

              {/* Language Toggle */}
              {enableEnglishLanguage && (
                <NeumorphicButton
                  onClick={toggleLanguage}
                  variant="secondary"
                  size="sm"
                  className="flex items-center space-x-2 rtl:space-x-reverse"
                >
                  <Globe className="w-4 h-4" />
                  <span>{language === 'ar' ? 'EN' : 'AR'}</span>
                </NeumorphicButton>
              )}

              {/* Cart */}
              <NeumorphicButton
                onClick={onShowCart}
                variant="secondary"
                className="relative"
              >
                <ShoppingCart className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </NeumorphicButton>

              {/* User */}
              {user ? (
                <div className="relative">
                  <NeumorphicButton
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsUserDropdownOpen(!isUserDropdownOpen);
                    }}
                    variant="secondary"
                    className="flex items-center space-x-2 rtl:space-x-reverse"
                  >
                    <User className="w-4 h-4" />
                    <span className="hidden md:inline">{user.fullName}</span>
                    <ChevronDown className="w-4 h-4" />
                  </NeumorphicButton>
                  
                  {isUserDropdownOpen && (
                    <div className="absolute top-full mt-2 right-0 rtl:right-auto rtl:left-0 w-48">
                      <NeumorphicCard className="p-2">
                        <div className="space-y-2">
                          <div className="px-3 py-2 text-sm text-gray-600 border-b border-gray-200">
                            {t('common.welcome')}, {user.fullName}
                          </div>
                          <Link to="/profile">
                          <button className="w-full text-left rtl:text-right px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                            {isRTL ? 'الملف الشخصي' : 'Profile'}
                          </button>
                          </Link>
                          <Link to="/orders">
                          <button className="w-full text-left rtl:text-right px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                            {isRTL ? 'الطلبات' : 'My Orders'}
                          </button>
                          </Link>
                  {user.isAdmin && (
                    <Link to="/admin/dashboard">
                            <button className="w-full text-left rtl:text-right px-3 py-2 text-sm text-blue-600 hover:bg-gray-50 rounded-lg transition-colors">
                        {isRTL ? 'لوحة الإدارة' : 'Admin Panel'}
                            </button>
                    </Link>
                  )}
                          <div className="border-t border-gray-200 pt-2">
                            <button 
                              onClick={logout}
                              className="w-full text-left rtl:text-right px-3 py-2 text-sm text-red-600 hover:bg-gray-50 rounded-lg transition-colors"
                            >
                              {t('nav.logout')}
                            </button>
                          </div>
                        </div>
                      </NeumorphicCard>
                    </div>
                  )}
                </div>
              ) : (
                <NeumorphicButton onClick={onShowAuth} variant="primary">
                  <User className="w-5 h-5" />
                </NeumorphicButton>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <NeumorphicButton
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              variant="secondary"
              className="lg:hidden"
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </NeumorphicButton>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <NeumorphicCard className="lg:hidden mt-4 p-4" inset>
              <div className="space-y-4">
                {/* Navigation Categories */}
                <nav className="flex flex-col space-y-3">
                  {categories.map((category) => (
                    <button
                      key={category.key}
                      onClick={() => {
                        onCategoryChange(category.key);
                        setIsMenuOpen(false);
                      }}
                      className="text-gray-600 hover:text-gray-800 transition-colors duration-200 text-left rtl:text-right py-2"
                    >
                      {category.label}
                    </button>
                  ))}
                </nav>

                {/* Divider */}
                <div className="border-t border-gray-200 pt-4"></div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  {/* Theme Toggle */}
                  <NeumorphicButton
                    onClick={() => {
                      toggleTheme();
                      setIsMenuOpen(false);
                    }}
                    variant="secondary"
                    className="w-full flex items-center justify-center space-x-2 rtl:space-x-reverse"
                  >
                    {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    <span>{theme === 'light' ? (isRTL ? 'الوضع الليلي' : 'Dark Mode') : (isRTL ? 'الوضع النهاري' : 'Light Mode')}</span>
                  </NeumorphicButton>

                  {/* Language Toggle */}
                  {enableEnglishLanguage && (
                    <NeumorphicButton
                      onClick={() => {
                        toggleLanguage();
                        setIsMenuOpen(false);
                      }}
                      variant="secondary"
                      className="w-full flex items-center justify-center space-x-2 rtl:space-x-reverse"
                    >
                      <Globe className="w-4 h-4" />
                      <span>{language === 'ar' ? 'English' : 'العربية'}</span>
                    </NeumorphicButton>
                  )}

                  {/* Cart */}
                  <NeumorphicButton
                    onClick={() => {
                      onShowCart();
                      setIsMenuOpen(false);
                    }}
                    variant="secondary"
                    className="w-full relative flex items-center justify-center space-x-2 rtl:space-x-reverse"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    <span>{isRTL ? 'السلة' : 'Cart'}</span>
                    {totalItems > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {totalItems}
                      </span>
                    )}
                  </NeumorphicButton>

                  {/* User Section */}
                  {user ? (
                    <div className="space-y-2">
                      <div className="px-3 py-2 text-sm text-gray-600 border-b border-gray-200 text-center">
                        {t('common.welcome')}, {user.fullName}
                      </div>
                      <div className="space-y-2">
                        <Link to="/profile" onClick={() => setIsMenuOpen(false)}>
                          <NeumorphicButton variant="secondary" className="w-full">
                            {isRTL ? 'الملف الشخصي' : 'Profile'}
                          </NeumorphicButton>
                        </Link>
                        <Link to="/orders" onClick={() => setIsMenuOpen(false)}>
                          <NeumorphicButton variant="secondary" className="w-full">
                            {isRTL ? 'الطلبات' : 'My Orders'}
                          </NeumorphicButton>
                        </Link>
                        {user.isAdmin && (
                          <Link to="/admin/dashboard" onClick={() => setIsMenuOpen(false)}>
                            <NeumorphicButton variant="primary" className="w-full">
                              {isRTL ? 'لوحة الإدارة' : 'Admin Panel'}
                            </NeumorphicButton>
                          </Link>
                        )}
                        <NeumorphicButton 
                          onClick={() => {
                            logout();
                            setIsMenuOpen(false);
                          }}
                          variant="secondary"
                          className="w-full text-red-600 hover:text-red-700"
                        >
                          {t('nav.logout')}
                        </NeumorphicButton>
                      </div>
                    </div>
                  ) : (
                    <NeumorphicButton 
                      onClick={() => {
                        onShowAuth();
                        setIsMenuOpen(false);
                      }}
                      variant="primary"
                      className="w-full flex items-center justify-center space-x-2 rtl:space-x-reverse"
                    >
                      <User className="w-5 h-5" />
                      <span>{isRTL ? 'تسجيل الدخول' : 'Login'}</span>
                    </NeumorphicButton>
                  )}
                </div>
              </div>
            </NeumorphicCard>
          )}
        </div>
      </NeumorphicCard>
    </header>
  );
};
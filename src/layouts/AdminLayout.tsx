import React from 'react';
import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  BarChart3, 
  Settings,
  ArrowLeft,
  Menu,
  X,
  Image
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { NeumorphicCard } from '../components/NeumorphicCard';
import { NeumorphicButton } from '../components/NeumorphicButton';
import { useState } from 'react';

export const AdminLayout: React.FC = () => {
  const { user } = useAuth();
  const { t, isRTL } = useLanguage();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user || !user.isAdmin) {
    return <Navigate to="/" replace />;
  }

  const menuItems = [
    {
      path: '/admin/dashboard',
      icon: LayoutDashboard,
      label: isRTL ? 'لوحة التحكم' : 'Dashboard',
    },
    {
      path: '/admin/hero',
      icon: Image,
      label: isRTL ? 'إدارة قسم البطل' : 'Hero Section',
    },
    {
      path: '/admin/products',
      icon: Package,
      label: isRTL ? 'إدارة المنتجات' : 'Product Management',
    },
    {
      path: '/admin/orders',
      icon: ShoppingCart,
      label: isRTL ? 'الطلبات' : 'Orders',
    },
    {
      path: '/admin/customers',
      icon: Users,
      label: isRTL ? 'العملاء' : 'Customers',
    },
    {
      path: '/admin/analytics',
      icon: BarChart3,
      label: isRTL ? 'التحليلات' : 'Analytics',
    },
    {
      path: '/admin/settings',
      icon: Settings,
      label: isRTL ? 'إعدادات المتجر' : 'Store Settings',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 ${isRTL ? 'right-0' : 'left-0'} z-50
        w-64 bg-gray-100 transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : isRTL ? 'translate-x-full' : '-translate-x-full'}
        lg:translate-x-0
      `}>
        <NeumorphicCard className="h-full m-4" hover={false}>
          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                <NeumorphicCard className="p-2" inset>
                  <Settings className="w-6 h-6 text-blue-600" />
                </NeumorphicCard>
                <h2 className="text-xl font-bold text-gray-800">
                  {isRTL ? 'لوحة الإدارة' : 'Admin Panel'}
                </h2>
              </div>
              <NeumorphicButton
                onClick={() => setSidebarOpen(false)}
                variant="secondary"
                size="sm"
                className="lg:hidden"
              >
                <X className="w-4 h-4" />
              </NeumorphicButton>
            </div>

            {/* Navigation */}
            <nav className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className="block"
                  >
                    <NeumorphicCard 
                      className={`p-3 transition-all duration-200 ${
                        isActive ? 'bg-blue-50' : ''
                      }`}
                      inset={isActive}
                    >
                      <div className="flex items-center space-x-3 rtl:space-x-reverse">
                        <Icon className={`w-5 h-5 ${
                          isActive ? 'text-blue-600' : 'text-gray-600'
                        }`} />
                        <span className={`font-medium ${
                          isActive ? 'text-blue-800' : 'text-gray-700'
                        }`}>
                          {item.label}
                        </span>
                      </div>
                    </NeumorphicCard>
                  </Link>
                );
              })}
            </nav>

            {/* Back to Store */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <Link to="/" className="block">
                <NeumorphicButton
                  variant="secondary"
                  className="w-full flex items-center justify-center space-x-2 rtl:space-x-reverse"
                >
                  <ArrowLeft className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
                  <span>{isRTL ? 'العودة للمتجر' : 'Back to Store'}</span>
                </NeumorphicButton>
              </Link>
            </div>
          </div>
        </NeumorphicCard>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-0">
        {/* Mobile Header */}
        <div className="lg:hidden bg-gray-100 p-4">
          <NeumorphicCard className="p-4" hover={false}>
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold text-gray-800">
                {isRTL ? 'لوحة الإدارة' : 'Admin Panel'}
              </h1>
              <NeumorphicButton
                onClick={() => setSidebarOpen(true)}
                variant="secondary"
              >
                <Menu className="w-5 h-5" />
              </NeumorphicButton>
            </div>
          </NeumorphicCard>
        </div>

        {/* Page Content */}
        <div className="p-4 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
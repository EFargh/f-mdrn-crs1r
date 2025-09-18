import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, 
  ShoppingCart, 
  Users, 
  DollarSign,
  TrendingUp,
  Eye,
  Plus,
  Settings,
  Clock,
  UserPlus
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { supabase } from '../../lib/supabase';
import { NeumorphicCard } from '../../components/NeumorphicCard';
import { NeumorphicButton } from '../../components/NeumorphicButton';

interface DashboardMetrics {
  totalProducts: number;
  ordersToday: number;
  activeCustomers: number;
  todayRevenue: number;
}

interface RecentActivity {
  id: string;
  type: 'product' | 'order' | 'customer';
  action: string;
  item: string;
  time: string;
  icon: typeof Package;
}

export const Dashboard: React.FC = () => {
  const { isRTL, t } = useLanguage();
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalProducts: 0,
    ordersToday: 0,
    activeCustomers: 0,
    todayRevenue: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      await Promise.all([
        fetchMetrics(),
        fetchRecentActivity(),
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setError(isRTL ? 'حدث خطأ أثناء تحميل البيانات' : 'Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fetchMetrics = async () => {
    try {
      // Get today's date range
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

      // Fetch total products
      const { count: totalProducts, error: productsError } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });

      if (productsError) {
        console.error('Error fetching products count:', productsError);
      }

      // Fetch orders today
      const { data: ordersToday, error: ordersTodayError } = await supabase
        .from('orders')
        .select('total_amount')
        .gte('created_at', startOfDay.toISOString())
        .lt('created_at', endOfDay.toISOString());

      if (ordersTodayError) {
        console.error('Error fetching today\'s orders:', ordersTodayError);
      }

      // Fetch active customers (non-admin users)
      const { count: activeCustomers, error: customersError } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('is_admin', false);

      if (customersError) {
        console.error('Error fetching customers count:', customersError);
      }

      // Calculate today's revenue
      const todayRevenue = ordersToday?.reduce((sum, order) => sum + parseFloat(order.total_amount.toString()), 0) || 0;

      setMetrics({
        totalProducts: totalProducts || 0,
        ordersToday: ordersToday?.length || 0,
        activeCustomers: activeCustomers || 0,
        todayRevenue: todayRevenue,
      });
    } catch (error) {
      console.error('Error fetching metrics:', error);
      throw error;
    }
  };

  const fetchRecentActivity = async () => {
    try {
      const activities: RecentActivity[] = [];

      // Fetch recent products (last 5)
      const { data: recentProducts, error: productsError } = await supabase
        .from('products')
        .select('id, name_ar, name_en, created_at')
        .order('created_at', { ascending: false })
        .limit(5);

      if (productsError) {
        console.error('Error fetching recent products:', productsError);
      } else if (recentProducts) {
        recentProducts.forEach(product => {
          activities.push({
            id: `product-${product.id}`,
            type: 'product',
            action: isRTL ? 'تم إضافة منتج جديد' : 'New product added',
            item: isRTL ? product.name_ar : product.name_en,
            time: formatTimeAgo(product.created_at),
            icon: Package,
          });
        });
      }

      // Fetch recent orders (last 5)
      const { data: recentOrders, error: ordersError } = await supabase
        .from('orders')
        .select('id, created_at, total_amount, user_id')
        .order('created_at', { ascending: false })
        .limit(5);

      if (ordersError) {
        console.error('Error fetching recent orders:', ordersError);
      } else if (recentOrders) {
        recentOrders.forEach(order => {
          activities.push({
            id: `order-${order.id}`,
            type: 'order',
            action: isRTL ? 'طلب جديد' : 'New order received',
            item: `${isRTL ? 'الطلب' : 'Order'} #${order.id.slice(-8)}`,
            time: formatTimeAgo(order.created_at),
            icon: ShoppingCart,
          });
        });
      }

      // Fetch recent customers (last 5)
      const { data: recentCustomers, error: customersError } = await supabase
        .from('profiles')
        .select('id, full_name, created_at')
        .eq('is_admin', false)
        .order('created_at', { ascending: false })
        .limit(5);

      if (customersError) {
        console.error('Error fetching recent customers:', customersError);
      } else if (recentCustomers) {
        recentCustomers.forEach(customer => {
          activities.push({
            id: `customer-${customer.id}`,
            type: 'customer',
            action: isRTL ? 'عميل جديد' : 'New customer registered',
            item: customer.full_name,
            time: formatTimeAgo(customer.created_at),
            icon: UserPlus,
          });
        });
      }

      // Sort all activities by time (most recent first)
      activities.sort((a, b) => {
        // Extract the original timestamps for proper sorting
        const timeA = getTimestampFromActivity(a);
        const timeB = getTimestampFromActivity(b);
        return new Date(timeB).getTime() - new Date(timeA).getTime();
      });

      // Take only the 10 most recent activities
      setRecentActivity(activities.slice(0, 10));
    } catch (error) {
      console.error('Error fetching recent activity:', error);
      throw error;
    }
  };

  const getTimestampFromActivity = (activity: RecentActivity): string => {
    // This is a helper to get the original timestamp for sorting
    // In a real implementation, you'd store the original timestamp
    // For now, we'll use a simple heuristic based on the time string
    const now = new Date();
    if (activity.time.includes('hour') || activity.time.includes('ساعة')) {
      const hours = parseInt(activity.time.match(/\d+/)?.[0] || '0');
      return new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString();
    }
    if (activity.time.includes('minute') || activity.time.includes('دقيقة')) {
      const minutes = parseInt(activity.time.match(/\d+/)?.[0] || '0');
      return new Date(now.getTime() - minutes * 60 * 1000).toISOString();
    }
    return now.toISOString();
  };

  const formatTimeAgo = (timestamp: string): string => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) {
      return isRTL ? 'الآن' : 'Just now';
    } else if (diffInMinutes < 60) {
      return isRTL ? `منذ ${diffInMinutes} دقيقة` : `${diffInMinutes} minutes ago`;
    } else if (diffInMinutes < 1440) { // Less than 24 hours
      const hours = Math.floor(diffInMinutes / 60);
      return isRTL ? `منذ ${hours} ساعة` : `${hours} hours ago`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return isRTL ? `منذ ${days} يوم` : `${days} days ago`;
    }
  };

  const metricsConfig = [
    {
      title: isRTL ? 'إجمالي المنتجات' : 'Total Products',
      value: metrics.totalProducts.toString(),
      icon: Package,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: isRTL ? 'الطلبات اليوم' : 'Orders Today',
      value: metrics.ordersToday.toString(),
      icon: ShoppingCart,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: isRTL ? 'العملاء النشطون' : 'Active Customers',
      value: metrics.activeCustomers.toString(),
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: isRTL ? 'المبيعات اليوم' : 'Today\'s Revenue',
      value: `${metrics.todayRevenue.toFixed(2)} ${t('common.currency')}`,
      icon: DollarSign,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
  ];

  const quickActions = [
    {
      title: isRTL ? 'إضافة منتج جديد' : 'Add New Product',
      description: isRTL ? 'إضافة منتج جديد للمتجر' : 'Add a new product to your store',
      icon: Plus,
      link: '/admin/products',
      color: 'text-green-600',
    },
    {
      title: isRTL ? 'عرض الطلبات' : 'View Orders',
      description: isRTL ? 'إدارة ومتابعة الطلبات' : 'Manage and track orders',
      icon: Eye,
      link: '/admin/orders',
      color: 'text-blue-600',
    },
    {
      title: isRTL ? 'إعدادات المتجر' : 'Store Settings',
      description: isRTL ? 'تخصيص إعدادات المتجر' : 'Customize store settings',
      icon: Settings,
      link: '/admin/settings',
      color: 'text-purple-600',
    },
  ];

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {isRTL ? 'لوحة التحكم' : 'Dashboard'}
          </h1>
          <p className="text-gray-600">
            {isRTL ? 'نظرة عامة على أداء متجرك' : 'Overview of your store performance'}
          </p>
        </div>

        <NeumorphicCard className="p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{isRTL ? 'جاري التحميل...' : 'Loading...'}</p>
        </NeumorphicCard>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {isRTL ? 'لوحة التحكم' : 'Dashboard'}
          </h1>
          <p className="text-gray-600">
            {isRTL ? 'نظرة عامة على أداء متجرك' : 'Overview of your store performance'}
          </p>
        </div>

        <NeumorphicCard className="p-8 text-center" inset>
          <div className="text-6xl mb-4 text-red-500">⚠️</div>
          <h2 className="text-2xl font-bold text-red-600 mb-2">
            {isRTL ? 'خطأ في تحميل البيانات' : 'Error Loading Data'}
          </h2>
          <p className="text-red-500 mb-4">{error}</p>
          <NeumorphicButton
            onClick={loadDashboardData}
            variant="primary"
          >
            {isRTL ? 'إعادة المحاولة' : 'Retry'}
          </NeumorphicButton>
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
            {isRTL ? 'لوحة التحكم' : 'Dashboard'}
          </h1>
          <p className="text-gray-600">
            {isRTL ? 'نظرة عامة على أداء متجرك' : 'Overview of your store performance'}
          </p>
        </div>
        <NeumorphicButton
          onClick={loadDashboardData}
          variant="secondary"
          size="sm"
          className="flex items-center space-x-2 rtl:space-x-reverse"
        >
          <TrendingUp className="w-4 h-4" />
          <span>{isRTL ? 'تحديث' : 'Refresh'}</span>
        </NeumorphicButton>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricsConfig.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <NeumorphicCard key={index} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{metric.title}</p>
                  <p className="text-2xl font-bold text-gray-800">{metric.value}</p>
                </div>
                <NeumorphicCard className={`p-3 ${metric.bgColor}`} inset>
                  <Icon className={`w-6 h-6 ${metric.color}`} />
                </NeumorphicCard>
              </div>
            </NeumorphicCard>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {isRTL ? 'الإجراءات السريعة' : 'Quick Actions'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <NeumorphicCard key={index} className="p-6 group hover:shadow-neumorphic-hover transition-all duration-300">
                <div className="flex items-start space-x-4 rtl:space-x-reverse">
                  <NeumorphicCard className="p-3 bg-gray-50" inset>
                    <Icon className={`w-6 h-6 ${action.color}`} />
                  </NeumorphicCard>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800 mb-2">{action.title}</h3>
                    <p className="text-gray-600 text-sm mb-4">{action.description}</p>
                    <Link to={action.link}>
                      <NeumorphicButton variant="primary" size="sm">
                        {isRTL ? 'انتقال' : 'Go'}
                      </NeumorphicButton>
                    </Link>
                  </div>
                </div>
              </NeumorphicCard>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {isRTL ? 'النشاط الأخير' : 'Recent Activity'}
        </h2>
        <NeumorphicCard className="p-6">
          {recentActivity.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">
                {isRTL ? 'لا توجد أنشطة حديثة' : 'No recent activity'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentActivity.map((activity) => {
                const Icon = activity.icon;
                return (
                  <div key={activity.id} className="flex items-center space-x-4 rtl:space-x-reverse py-3 border-b border-gray-100 last:border-b-0">
                    <NeumorphicCard className="p-2 bg-gray-50" inset>
                      <Icon className="w-4 h-4 text-gray-600" />
                    </NeumorphicCard>
                    <div className="flex-1">
                      <p className="text-gray-800 font-medium">{activity.action}</p>
                      <p className="text-gray-600 text-sm truncate">{activity.item}</p>
                    </div>
                    <span className="text-gray-500 text-sm flex-shrink-0">{activity.time}</span>
                  </div>
                );
              })}
            </div>
          )}
        </NeumorphicCard>
      </div>

      {/* Performance Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Summary */}
        <NeumorphicCard className="p-6">
          <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
            <NeumorphicCard className="p-2 bg-green-50" inset>
              <TrendingUp className="w-5 h-5 text-green-600" />
            </NeumorphicCard>
            <h2 className="text-xl font-bold text-gray-800">
              {isRTL ? 'ملخص اليوم' : 'Today\'s Summary'}
            </h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">{isRTL ? 'الطلبات' : 'Orders'}</span>
              <span className="font-semibold text-gray-800">{metrics.ordersToday}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">{isRTL ? 'الإيرادات' : 'Revenue'}</span>
              <span className="font-semibold text-gray-800">
                {metrics.todayRevenue.toFixed(2)} {isRTL ? 'ريال' : 'SAR'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">{isRTL ? 'متوسط قيمة الطلب' : 'Average Order Value'}</span>
              <span className="font-semibold text-gray-800">
                {metrics.ordersToday > 0 
                  ? (metrics.todayRevenue / metrics.ordersToday).toFixed(2)
                  : '0.00'
                } {isRTL ? 'ريال' : 'SAR'}
              </span>
            </div>
          </div>
        </NeumorphicCard>

        {/* Store Overview */}
        <NeumorphicCard className="p-6">
          <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
            <NeumorphicCard className="p-2 bg-blue-50" inset>
              <Package className="w-5 h-5 text-blue-600" />
            </NeumorphicCard>
            <h2 className="text-xl font-bold text-gray-800">
              {isRTL ? 'نظرة عامة على المتجر' : 'Store Overview'}
            </h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">{isRTL ? 'إجمالي المنتجات' : 'Total Products'}</span>
              <span className="font-semibold text-gray-800">{metrics.totalProducts}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">{isRTL ? 'العملاء المسجلون' : 'Registered Customers'}</span>
              <span className="font-semibold text-gray-800">{metrics.activeCustomers}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">{isRTL ? 'حالة المتجر' : 'Store Status'}</span>
              <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                {isRTL ? 'نشط' : 'Active'}
              </span>
            </div>
          </div>
        </NeumorphicCard>
      </div>
    </div>
  );
};
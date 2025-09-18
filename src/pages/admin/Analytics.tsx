import React from 'react';
import { BarChart3, TrendingUp, DollarSign, Users, ShoppingCart, Eye } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { NeumorphicCard } from '../../components/NeumorphicCard';

export const Analytics: React.FC = () => {
  const { isRTL } = useLanguage();

  const metrics = [
    {
      title: isRTL ? 'إجمالي المبيعات' : 'Total Sales',
      value: '125,430 SAR',
      change: '+12.5%',
      trend: 'up',
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: isRTL ? 'الطلبات' : 'Orders',
      value: '1,234',
      change: '+8.2%',
      trend: 'up',
      icon: ShoppingCart,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: isRTL ? 'العملاء الجدد' : 'New Customers',
      value: '89',
      change: '+15.3%',
      trend: 'up',
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: isRTL ? 'معدل التحويل' : 'Conversion Rate',
      value: '3.2%',
      change: '-2.1%',
      trend: 'down',
      icon: TrendingUp,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
  ];

  const topProducts = [
    { name: isRTL ? 'هاتف ذكي متطور' : 'Advanced Smartphone', sales: 45, revenue: 134700 },
    { name: isRTL ? 'لابتوب قوي للألعاب' : 'Gaming Laptop Pro', sales: 23, revenue: 206770 },
    { name: isRTL ? 'قميص قطني أنيق' : 'Elegant Cotton Shirt', sales: 67, revenue: 20033 },
    { name: isRTL ? 'مصباح ذكي LED' : 'Smart LED Lamp', sales: 34, revenue: 20366 },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          {isRTL ? 'التحليلات والتقارير' : 'Analytics & Reports'}
        </h1>
        <p className="text-gray-600">
          {isRTL ? 'تحليل أداء متجرك ومبيعاتك' : 'Analyze your store performance and sales'}
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <NeumorphicCard key={index} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <NeumorphicCard className={`p-3 ${metric.bgColor}`} inset>
                  <Icon className={`w-6 h-6 ${metric.color}`} />
                </NeumorphicCard>
                <span className={`text-sm font-medium ${
                  metric.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {metric.change}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">{metric.title}</p>
                <p className="text-2xl font-bold text-gray-800">{metric.value}</p>
              </div>
            </NeumorphicCard>
          );
        })}
      </div>

      {/* Charts Placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <NeumorphicCard className="p-6">
          <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
            <NeumorphicCard className="p-2 bg-blue-50" inset>
              <BarChart3 className="w-5 h-5 text-blue-600" />
            </NeumorphicCard>
            <h2 className="text-xl font-bold text-gray-800">
              {isRTL ? 'المبيعات الشهرية' : 'Monthly Sales'}
            </h2>
          </div>
          <NeumorphicCard className="h-64 flex items-center justify-center" inset>
            <div className="text-center text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p>{isRTL ? 'مخطط المبيعات قريباً' : 'Sales Chart Coming Soon'}</p>
            </div>
          </NeumorphicCard>
        </NeumorphicCard>

        {/* Traffic Chart */}
        <NeumorphicCard className="p-6">
          <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
            <NeumorphicCard className="p-2 bg-green-50" inset>
              <Eye className="w-5 h-5 text-green-600" />
            </NeumorphicCard>
            <h2 className="text-xl font-bold text-gray-800">
              {isRTL ? 'حركة الزوار' : 'Website Traffic'}
            </h2>
          </div>
          <NeumorphicCard className="h-64 flex items-center justify-center" inset>
            <div className="text-center text-gray-500">
              <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p>{isRTL ? 'مخطط الزوار قريباً' : 'Traffic Chart Coming Soon'}</p>
            </div>
          </NeumorphicCard>
        </NeumorphicCard>
      </div>

      {/* Top Products */}
      <NeumorphicCard className="p-6">
        <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
          <NeumorphicCard className="p-2 bg-purple-50" inset>
            <TrendingUp className="w-5 h-5 text-purple-600" />
          </NeumorphicCard>
          <h2 className="text-xl font-bold text-gray-800">
            {isRTL ? 'أفضل المنتجات مبيعاً' : 'Top Selling Products'}
          </h2>
        </div>
        
        <div className="space-y-4">
          {topProducts.map((product, index) => (
            <NeumorphicCard key={index} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 rtl:space-x-reverse">
                  <NeumorphicCard className="w-8 h-8 bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600" inset>
                    {index + 1}
                  </NeumorphicCard>
                  <div>
                    <p className="font-medium text-gray-800">{product.name}</p>
                    <p className="text-sm text-gray-600">
                      {product.sales} {isRTL ? 'مبيعة' : 'sold'}
                    </p>
                  </div>
                </div>
                <div className="text-right rtl:text-left">
                  <p className="font-bold text-gray-800">
                    {product.revenue.toLocaleString()} {t('common.currency')}
                  </p>
                </div>
              </div>
            </NeumorphicCard>
          ))}
        </div>
      </NeumorphicCard>

      {/* Placeholder Notice */}
      <NeumorphicCard className="p-8 text-center" inset>
        <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-700 mb-2">
          {isRTL ? 'قريباً: تحليلات متقدمة' : 'Coming Soon: Advanced Analytics'}
        </h3>
        <p className="text-gray-600">
          {isRTL 
            ? 'ستتمكن قريباً من الوصول لتحليلات مفصلة، مخططات تفاعلية، وتقارير شاملة'
            : 'Soon you\'ll have access to detailed analytics, interactive charts, and comprehensive reports'
          }
        </p>
      </NeumorphicCard>
    </div>
  );
};
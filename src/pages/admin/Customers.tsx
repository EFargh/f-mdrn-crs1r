import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Mail, Phone } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { NeumorphicCard } from '../../components/NeumorphicCard';
import { NeumorphicButton } from '../../components/NeumorphicButton';

export const Customers: React.FC = () => {
  const { isRTL, t } = useLanguage();
  const { user } = useAuth();
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCustomers, setTotalCustomers] = useState(0);

  useEffect(() => {
    loadCustomers();
  }, [currentPage, searchQuery]);

  const loadCustomers = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '20',
        ...(searchQuery && { search: searchQuery }),
      });

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-helpers/customers?${params}`,
        {
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const result = await response.json();
      
      if (result.success) {
        setCustomers(result.customers || []);
        setTotalCustomers(result.pagination?.total || 0);
      } else {
        console.error('Error loading customers:', result.error);
      }
    } catch (error) {
      console.error('Error loading customers:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          {isRTL ? 'إدارة العملاء' : 'Customer Management'}
        </h1>
        <p className="text-gray-600">
          {isRTL ? 'عرض وإدارة معلومات العملاء' : 'View and manage customer information'}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          {
            title: isRTL ? 'إجمالي العملاء' : 'Total Customers',
            value: totalCustomers.toString(),
            icon: Users,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
          },
          {
            title: isRTL ? 'عملاء جدد هذا الشهر' : 'New This Month',
            value: customers.filter(c => {
              const joinDate = new Date(c.created_at);
              const now = new Date();
              const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
              return joinDate >= monthAgo;
            }).length.toString(),
            icon: UserPlus,
            color: 'text-green-600',
            bgColor: 'bg-green-50',
          },
          {
            title: isRTL ? 'العملاء النشطون' : 'Active Customers',
            value: customers.filter(c => c.orderCount > 0).length.toString(),
            icon: Users,
            color: 'text-purple-600',
            bgColor: 'bg-purple-50',
          },
          {
            title: isRTL ? 'متوسط الإنفاق' : 'Average Spending',
            value: customers.length > 0 
              ? `${(customers.reduce((sum, c) => sum + (c.totalSpent || 0), 0) / customers.length).toFixed(0)} ${t('common.currency')}`
              : `0 ${t('common.currency')}`,
            icon: Users,
            color: 'text-yellow-600',
            bgColor: 'bg-yellow-50',
          },
        ].map((stat, index) => {
          const Icon = stat.icon;
          return (
            <NeumorphicCard key={index} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                </div>
                <NeumorphicCard className={`p-3 ${stat.bgColor}`} inset>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </NeumorphicCard>
              </div>
            </NeumorphicCard>
          );
        })}
      </div>

      {/* Search */}
      <NeumorphicCard className="p-6">
        <div className="flex">
          <input
            type="text"
            placeholder={isRTL ? 'البحث في العملاء...' : 'Search customers...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </NeumorphicCard>

      {/* Customers Table */}
      {loading ? (
        <NeumorphicCard className="p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('common.loading')}</p>
        </NeumorphicCard>
      ) : (
      <NeumorphicCard className="overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">
            {isRTL ? 'قائمة العملاء' : 'Customer List'}
          </h2>
        </div>
        {customers.length === 0 ? (
          <div className="p-8 text-center">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">
              {isRTL ? 'لا توجد عملاء' : 'No customers found'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                    {isRTL ? 'العميل' : 'Customer'}
                  </th>
                  <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                    {isRTL ? 'البريد الإلكتروني' : 'Email'}
                  </th>
                  <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                    {isRTL ? 'الطلبات' : 'Orders'}
                  </th>
                  <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                    {isRTL ? 'إجمالي الإنفاق' : 'Total Spent'}
                  </th>
                  <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                    {isRTL ? 'تاريخ الانضمام' : 'Join Date'}
                  </th>
                  <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                    {isRTL ? 'الحالة' : 'Status'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3 rtl:space-x-reverse">
                        <NeumorphicCard className="w-10 h-10 bg-blue-100 flex items-center justify-center" inset>
                          <span className="text-blue-600 font-semibold text-sm">
                            {customer.full_name?.split(' ')[0]?.[0] || 'U'}{customer.full_name?.split(' ')[1]?.[0] || ''}
                          </span>
                        </NeumorphicCard>
                        <div>
                          <p className="font-medium text-gray-800">{customer.full_name}</p>
                          <p className="text-sm text-gray-600">ID: {customer.id.slice(-8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-700">{customer.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-700 font-medium">
                      {customer.orderCount || 0}
                    </td>
                    <td className="px-6 py-4 text-gray-700 font-medium">
                      {(customer.totalSpent || 0).toFixed(2)} {t('common.currency')}
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {new Date(customer.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        (customer.orderCount || 0) > 0
                          ? 'bg-green-100 text-green-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {(customer.orderCount || 0) > 0
                          ? (isRTL ? 'نشط' : 'Active')
                          : (isRTL ? 'جديد' : 'New')
                        }
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </NeumorphicCard>
      )}
    </div>
  );
};
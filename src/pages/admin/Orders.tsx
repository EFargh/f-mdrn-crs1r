import React, { useState, useEffect } from 'react';
import { ShoppingCart, Clock, CheckCircle, XCircle } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { NeumorphicCard } from '../../components/NeumorphicCard';
import { NeumorphicButton } from '../../components/NeumorphicButton';

export const Orders: React.FC = () => {
  const { isRTL, t } = useLanguage();
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    loadOrders();
  }, [currentPage, statusFilter, searchQuery]);

  const loadOrders = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '20',
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(searchQuery && { search: searchQuery }),
      });

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-helpers/orders?${params}`,
        {
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const result = await response.json();
      
      if (result.success) {
        setOrders(result.orders || []);
        setStats(result.stats || stats);
      } else {
        console.error('Error loading orders:', result.error);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    if (!user) return;

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-helpers/update-order-status`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderId,
            status: newStatus,
          }),
        }
      );

      const result = await response.json();
      
      if (result.success) {
        // Refresh orders list
        loadOrders();
        alert(isRTL ? 'تم تحديث حالة الطلب بنجاح' : 'Order status updated successfully');
      } else {
        console.error('Error updating order status:', result.error);
        alert(isRTL ? 'حدث خطأ أثناء تحديث الطلب' : 'Error updating order status');
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      alert(isRTL ? 'حدث خطأ أثناء تحديث الطلب' : 'Error updating order status');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'delivered':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'processing':
        return <Clock className="w-4 h-4 text-blue-600" />;
      case 'shipped':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return isRTL ? 'قيد الانتظار' : 'Pending';
      case 'processing':
        return isRTL ? 'قيد المعالجة' : 'Processing';
      case 'shipped':
        return isRTL ? 'تم الشحن' : 'Shipped';
      case 'delivered':
        return isRTL ? 'مكتمل' : 'Completed';
      case 'cancelled':
        return isRTL ? 'ملغي' : 'Cancelled';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'shipped':
        return 'bg-green-100 text-green-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          {isRTL ? 'إدارة الطلبات' : 'Order Management'}
        </h1>
        <p className="text-gray-600">
          {isRTL ? 'متابعة وإدارة طلبات العملاء' : 'Track and manage customer orders'}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          {
            title: isRTL ? 'إجمالي الطلبات' : 'Total Orders',
            value: stats.total.toString(),
            icon: ShoppingCart,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
          },
          {
            title: isRTL ? 'قيد الانتظار' : 'Pending',
            value: stats.pending.toString(),
            icon: Clock,
            color: 'text-yellow-600',
            bgColor: 'bg-yellow-50',
          },
          {
            title: isRTL ? 'مكتملة' : 'Delivered',
            value: stats.delivered.toString(),
            icon: CheckCircle,
            color: 'text-green-600',
            bgColor: 'bg-green-50',
          },
          {
            title: isRTL ? 'ملغية' : 'Cancelled',
            value: stats.cancelled.toString(),
            icon: XCircle,
            color: 'text-red-600',
            bgColor: 'bg-red-50',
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

      {/* Filters */}
      <NeumorphicCard className="p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <input
              type="text"
              placeholder={isRTL ? 'البحث في الطلبات...' : 'Search orders...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          {/* Status Filter */}
          <div className="md:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">{isRTL ? 'جميع الحالات' : 'All Statuses'}</option>
              <option value="pending">{isRTL ? 'قيد الانتظار' : 'Pending'}</option>
              <option value="processing">{isRTL ? 'قيد المعالجة' : 'Processing'}</option>
              <option value="shipped">{isRTL ? 'تم الشحن' : 'Shipped'}</option>
              <option value="delivered">{isRTL ? 'مكتمل' : 'Delivered'}</option>
              <option value="cancelled">{isRTL ? 'ملغي' : 'Cancelled'}</option>
            </select>
          </div>
        </div>
      </NeumorphicCard>

      {/* Orders Table */}
      {loading ? (
        <NeumorphicCard className="p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('common.loading')}</p>
        </NeumorphicCard>
      ) : (
      <NeumorphicCard className="overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">
            {isRTL ? 'الطلبات الأخيرة' : 'Recent Orders'}
          </h2>
        </div>
        {orders.length === 0 ? (
          <div className="p-8 text-center">
            <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">
              {isRTL ? 'لا توجد طلبات' : 'No orders found'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                    {isRTL ? 'رقم الطلب' : 'Order ID'}
                  </th>
                  <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                    {isRTL ? 'العميل' : 'Customer'}
                  </th>
                  <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                    {isRTL ? 'التاريخ' : 'Date'}
                  </th>
                  <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                    {isRTL ? 'العناصر' : 'Items'}
                  </th>
                  <th className="px-6 py-4 text-left rtl:text-right text-sm font-medium text-gray-700">
                    {isRTL ? 'المجموع' : 'Total'}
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
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-800">
                      #{order.id.slice(-8)}
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {order.profiles?.full_name || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {order.items?.length || 0} {isRTL ? 'عنصر' : 'items'}
                    </td>
                    <td className="px-6 py-4 text-gray-700 font-medium">
                      {parseFloat(order.total_amount).toFixed(2)} {t('common.currency')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        {getStatusIcon(order.status)}
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                          {getStatusText(order.status)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="text-sm border border-gray-300 rounded px-2 py-1"
                      >
                        <option value="pending">{isRTL ? 'قيد الانتظار' : 'Pending'}</option>
                        <option value="processing">{isRTL ? 'قيد المعالجة' : 'Processing'}</option>
                        <option value="shipped">{isRTL ? 'تم الشحن' : 'Shipped'}</option>
                        <option value="delivered">{isRTL ? 'مكتمل' : 'Delivered'}</option>
                        <option value="cancelled">{isRTL ? 'ملغي' : 'Cancelled'}</option>
                      </select>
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
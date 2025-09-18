import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Clock, CheckCircle, XCircle, Package } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { NeumorphicCard } from '../components/NeumorphicCard';
import { NeumorphicButton } from '../components/NeumorphicButton';

export const CustomerOrders: React.FC = () => {
  const { t, language, isRTL } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    } else {
      loadOrders();
    }
  }, [isAuthenticated, navigate]);

  const loadOrders = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: '1',
        limit: '50',
        search: user.id, // Search by user ID to get only this user's orders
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
        // Filter orders to only show current user's orders
        const userOrders = result.orders.filter((order: any) => order.user_id === user.id);
        setOrders(userOrders || []);
      } else {
        console.error('Error loading orders:', result.error);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'processing':
        return <Package className="w-4 h-4 text-blue-600" />;
      case 'shipped':
        return <Package className="w-4 h-4 text-green-600" />;
      case 'delivered':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-600" />;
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
        return isRTL ? 'تم التسليم' : 'Delivered';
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
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <NeumorphicButton
            onClick={() => navigate('/')}
            variant="secondary"
            className="mb-4 flex items-center space-x-2 rtl:space-x-reverse"
          >
            <ArrowLeft className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
            <span>{isRTL ? 'العودة للمتجر' : 'Back to Store'}</span>
          </NeumorphicButton>
          
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {isRTL ? 'طلباتي' : 'My Orders'}
          </h1>
          <p className="text-gray-600">
            {isRTL ? 'تتبع وإدارة طلباتك' : 'Track and manage your orders'}
          </p>
        </div>

        {loading ? (
          <NeumorphicCard className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">{t('common.loading')}</p>
          </NeumorphicCard>
        ) : orders.length === 0 ? (
          <NeumorphicCard className="p-8 text-center">
            <ShoppingBag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              {isRTL ? 'لا توجد طلبات' : 'No Orders Yet'}
            </h3>
            <p className="text-gray-600 mb-4">
              {isRTL ? 'لم تقم بأي طلبات حتى الآن' : "You haven't placed any orders yet"}
            </p>
            <NeumorphicButton
              onClick={() => navigate('/')}
              variant="primary"
            >
              {isRTL ? 'ابدأ التسوق' : 'Start Shopping'}
            </NeumorphicButton>
          </NeumorphicCard>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <NeumorphicCard key={order.id} className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                  <div className="flex items-center space-x-4 rtl:space-x-reverse mb-4 md:mb-0">
                    <NeumorphicCard className="p-3 bg-blue-50" inset>
                      <ShoppingBag className="w-6 h-6 text-blue-600" />
                    </NeumorphicCard>
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">
                        {isRTL ? 'طلب رقم' : 'Order'} #{order.id.slice(-8)}
                      </h3>
                      <p className="text-gray-600">
                        {new Date(order.created_at).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 rtl:space-x-reverse">
                    <div className="text-right rtl:text-left">
                      <p className="text-lg font-bold text-gray-800">
                        {parseFloat(order.total_amount).toFixed(2)} {t('common.currency')}
                      </p>
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        {getStatusIcon(order.status)}
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                          {getStatusText(order.status)}
                        </span>
                      </div>
                    </div>
                    
                    <NeumorphicButton
                      onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}
                      variant="secondary"
                      size="sm"
                    >
                      {selectedOrder?.id === order.id 
                        ? (isRTL ? 'إخفاء' : 'Hide')
                        : (isRTL ? 'التفاصيل' : 'Details')
                      }
                    </NeumorphicButton>
                  </div>
                </div>

                {/* Order Items Summary */}
                <div className="flex items-center space-x-2 rtl:space-x-reverse text-gray-600 mb-4">
                  <Package className="w-4 h-4" />
                  <span>
                    {order.items?.length || 0} {isRTL ? 'عنصر' : 'items'}
                  </span>
                </div>

                {/* Order Details */}
                {selectedOrder?.id === order.id && (
                  <NeumorphicCard className="mt-4 p-4" inset>
                    <h4 className="font-semibold text-gray-800 mb-4">
                      {isRTL ? 'تفاصيل الطلب' : 'Order Details'}
                    </h4>
                    
                    {/* Order Items */}
                    <div className="space-y-3 mb-6">
                      {order.items?.map((item: any, index: number) => (
                        <div key={index} className="flex items-center space-x-3 rtl:space-x-reverse">
                          <NeumorphicCard className="w-12 h-12 overflow-hidden flex-shrink-0" inset>
                            <img
                              src={item.image}
                              alt={language === 'ar' ? item.name_ar : item.name_en}
                              className="w-full h-full object-cover"
                            />
                          </NeumorphicCard>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-800 text-sm truncate">
                              {language === 'ar' ? item.name_ar : item.name_en}
                            </p>
                            <p className="text-gray-600 text-sm">
                              {item.quantity} × {item.price} {t('common.currency')}
                            </p>
                          </div>
                          <p className="font-semibold text-gray-800">
                            {(item.quantity * item.price).toFixed(2)} {t('common.currency')}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Shipping Address */}
                    {order.shipping_address && (
                      <div className="border-t border-gray-200 pt-4">
                        <h5 className="font-medium text-gray-800 mb-2">
                          {isRTL ? 'عنوان الشحن' : 'Shipping Address'}
                        </h5>
                        <div className="text-gray-600 text-sm space-y-1">
                          <p>{order.shipping_address.fullName}</p>
                          <p>{order.shipping_address.address}</p>
                          <p>{order.shipping_address.city}, {order.shipping_address.postalCode}</p>
                          <p>{order.shipping_address.country}</p>
                          <p>{order.shipping_address.phone}</p>
                        </div>
                      </div>
                    )}
                  </NeumorphicCard>
                )}
              </NeumorphicCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
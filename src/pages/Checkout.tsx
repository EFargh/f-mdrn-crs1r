import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, MapPin, User, Mail, Phone, CreditCard } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { NeumorphicCard } from '../components/NeumorphicCard';
import { NeumorphicButton } from '../components/NeumorphicButton';

export const Checkout: React.FC = () => {
  const { t, language, isRTL } = useLanguage();
  const { items, totalPrice, placeOrder } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [shippingDetails, setShippingDetails] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'Saudi Arabia',
    notes: '',
  });

  // Redirect if cart is empty
  if (items.length === 0) {
    navigate('/');
    return null;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setShippingDetails(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      alert(isRTL ? 'يجب تسجيل الدخول لإتمام الطلب' : 'Please login to place an order');
      return;
    }

    setLoading(true);
    try {
      const success = await placeOrder(shippingDetails);
      if (success) {
        alert(isRTL ? 'تم إنشاء الطلب بنجاح!' : 'Order placed successfully!');
        navigate('/');
      } else {
        alert(isRTL ? 'حدث خطأ أثناء إنشاء الطلب' : 'Error placing order');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      alert(isRTL ? 'حدث خطأ أثناء إنشاء الطلب' : 'Error placing order');
    } finally {
      setLoading(false);
    }
  };

  const shippingCost = totalPrice >= 200 ? 0 : 25; // Free shipping over 200 SAR
  const tax = totalPrice * 0.15; // 15% VAT
  const finalTotal = totalPrice + shippingCost + tax;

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
            {isRTL ? 'إتمام الطلب' : 'Checkout'}
          </h1>
          <p className="text-gray-600">
            {isRTL ? 'أكمل معلومات الشحن لإتمام طلبك' : 'Complete your shipping information to place your order'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Shipping Form */}
          <div className="lg:col-span-2">
            <NeumorphicCard className="p-6">
              <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
                <NeumorphicCard className="p-2 bg-blue-50" inset>
                  <MapPin className="w-5 h-5 text-blue-600" />
                </NeumorphicCard>
                <h2 className="text-xl font-bold text-gray-800">
                  {isRTL ? 'معلومات الشحن' : 'Shipping Information'}
                </h2>
              </div>

              <form onSubmit={handlePlaceOrder} className="space-y-6">
                {/* Personal Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <User className="w-4 h-4 inline mr-2" />
                      {isRTL ? 'الاسم الكامل' : 'Full Name'}
                    </label>
                    <NeumorphicCard inset className="p-1">
                      <input
                        type="text"
                        name="fullName"
                        value={shippingDetails.fullName}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                        placeholder={isRTL ? 'أدخل اسمك الكامل' : 'Enter your full name'}
                      />
                    </NeumorphicCard>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Mail className="w-4 h-4 inline mr-2" />
                      {isRTL ? 'البريد الإلكتروني' : 'Email'}
                    </label>
                    <NeumorphicCard inset className="p-1">
                      <input
                        type="email"
                        name="email"
                        value={shippingDetails.email}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                        placeholder={isRTL ? 'أدخل بريدك الإلكتروني' : 'Enter your email'}
                      />
                    </NeumorphicCard>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Phone className="w-4 h-4 inline mr-2" />
                    {isRTL ? 'رقم الهاتف' : 'Phone Number'}
                  </label>
                  <NeumorphicCard inset className="p-1">
                    <input
                      type="tel"
                      name="phone"
                      value={shippingDetails.phone}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                      placeholder={isRTL ? '+966 50 123 4567' : '+966 50 123 4567'}
                    />
                  </NeumorphicCard>
                </div>

                {/* Address Information */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="w-4 h-4 inline mr-2" />
                    {isRTL ? 'العنوان' : 'Address'}
                  </label>
                  <NeumorphicCard inset className="p-1">
                    <input
                      type="text"
                      name="address"
                      value={shippingDetails.address}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                      placeholder={isRTL ? 'أدخل عنوانك الكامل' : 'Enter your full address'}
                    />
                  </NeumorphicCard>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {isRTL ? 'المدينة' : 'City'}
                    </label>
                    <NeumorphicCard inset className="p-1">
                      <input
                        type="text"
                        name="city"
                        value={shippingDetails.city}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                        placeholder={isRTL ? 'الرياض' : 'Riyadh'}
                      />
                    </NeumorphicCard>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {isRTL ? 'الرمز البريدي' : 'Postal Code'}
                    </label>
                    <NeumorphicCard inset className="p-1">
                      <input
                        type="text"
                        name="postalCode"
                        value={shippingDetails.postalCode}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                        placeholder="12345"
                      />
                    </NeumorphicCard>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {isRTL ? 'الدولة' : 'Country'}
                    </label>
                    <NeumorphicCard inset className="p-1">
                      <input
                        type="text"
                        name="country"
                        value={shippingDetails.country}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-transparent border-none outline-none text-gray-700 p-3"
                        placeholder={isRTL ? 'المملكة العربية السعودية' : 'Saudi Arabia'}
                      />
                    </NeumorphicCard>
                  </div>
                </div>

                {/* Order Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {isRTL ? 'ملاحظات الطلب (اختياري)' : 'Order Notes (Optional)'}
                  </label>
                  <NeumorphicCard inset className="p-1">
                    <textarea
                      name="notes"
                      value={shippingDetails.notes}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full bg-transparent border-none outline-none text-gray-700 p-3 resize-none"
                      placeholder={isRTL ? 'أي ملاحظات خاصة بالطلب...' : 'Any special instructions for your order...'}
                    />
                  </NeumorphicCard>
                </div>

                {/* Place Order Button - Mobile */}
                <div className="lg:hidden">
                  <NeumorphicButton
                    type="submit"
                    loading={loading}
                    variant="success"
                    size="lg"
                    className="w-full flex items-center justify-center space-x-2 rtl:space-x-reverse"
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>
                      {isRTL ? `تأكيد الطلب - ${finalTotal.toFixed(2)} ر.س` : `Place Order - ${finalTotal.toFixed(2)} SAR`}
                    </span>
                  </NeumorphicButton>
                </div>
              </form>
            </NeumorphicCard>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <NeumorphicCard className="p-6 sticky top-8">
              <div className="flex items-center space-x-3 rtl:space-x-reverse mb-6">
                <NeumorphicCard className="p-2 bg-green-50" inset>
                  <ShoppingBag className="w-5 h-5 text-green-600" />
                </NeumorphicCard>
                <h2 className="text-xl font-bold text-gray-800">
                  {isRTL ? 'ملخص الطلب' : 'Order Summary'}
                </h2>
              </div>

              {/* Order Items */}
              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center space-x-3 rtl:space-x-reverse">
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

              {/* Order Totals */}
              <div className="space-y-3 border-t border-gray-200 pt-4">
                <div className="flex justify-between text-gray-700">
                  <span>{isRTL ? 'المجموع الفرعي' : 'Subtotal'}</span>
                  <span>{totalPrice.toFixed(2)} {t('common.currency')}</span>
                </div>
                
                <div className="flex justify-between text-gray-700">
                  <span>{isRTL ? 'الشحن' : 'Shipping'}</span>
                  <span>
                    {shippingCost === 0 
                      ? (isRTL ? 'مجاني' : 'Free')
                      : `${shippingCost} ${t('common.currency')}`
                    }
                  </span>
                </div>
                
                <div className="flex justify-between text-gray-700">
                  <span>{isRTL ? 'ضريبة القيمة المضافة (15%)' : 'VAT (15%)'}</span>
                  <span>{tax.toFixed(2)} {t('common.currency')}</span>
                </div>
                
                <div className="flex justify-between text-xl font-bold text-gray-800 border-t border-gray-200 pt-3">
                  <span>{isRTL ? 'المجموع الكلي' : 'Total'}</span>
                  <span>{finalTotal.toFixed(2)} {t('common.currency')}</span>
                </div>
              </div>

              {/* Free Shipping Notice */}
              {totalPrice < 200 && (
                <NeumorphicCard className="mt-4 p-3 bg-blue-50" inset>
                  <p className="text-blue-700 text-sm text-center">
                    {isRTL 
                      ? `أضف ${(200 - totalPrice).toFixed(2)} ر.س للحصول على شحن مجاني`
                      : `Add ${(200 - totalPrice).toFixed(2)} SAR for free shipping`
                    }
                  </p>
                </NeumorphicCard>
              )}

              {/* Place Order Button - Desktop */}
              <div className="hidden lg:block mt-6">
                <form onSubmit={handlePlaceOrder}>
                  <NeumorphicButton
                    type="submit"
                    loading={loading}
                    variant="success"
                    size="lg"
                    className="w-full flex items-center justify-center space-x-2 rtl:space-x-reverse"
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>
                      {isRTL ? `تأكيد الطلب - ${finalTotal.toFixed(2)} ر.س` : `Place Order - ${finalTotal.toFixed(2)} SAR`}
                    </span>
                  </NeumorphicButton>
                </form>
              </div>
            </NeumorphicCard>
          </div>
        </div>
      </div>
    </div>
  );
};
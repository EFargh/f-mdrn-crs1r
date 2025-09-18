import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Minus, Plus, ShoppingBag, MessageCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import { NeumorphicCard } from './NeumorphicCard';
import { NeumorphicButton } from './NeumorphicButton';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Cart: React.FC<CartProps> = ({ isOpen, onClose }) => {
  const { t, language, isRTL, whatsappNumber, enableStandardCheckout, enableWhatsappCheckout } = useLanguage();
  const { items, removeFromCart, updateQuantity, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (items.length === 0) return;
    onClose();
    navigate('/checkout');
  };

  const generateWhatsAppCartMessage = () => {
    const shippingCost = totalPrice >= 200 ? 0 : 25; // Free shipping over 200 SAR
    const tax = totalPrice * 0.15; // 15% VAT
    const finalTotal = totalPrice + shippingCost + tax;
    
    let message = '';
    
    if (language === 'ar') {
      message = `مرحباً! أود طلب المنتجات التالية:

🛒 *تفاصيل الطلب:*`;
      
      items.forEach((item, index) => {
        message += `
${index + 1}. ${item.name_ar}
   💰 السعر: ${item.price} ريال
   🔢 الكمية: ${item.quantity}
   💵 المجموع: ${(item.price * item.quantity).toFixed(2)} ريال`;
      });
      
      message += `

📊 *ملخص الطلب:*
💰 المجموع الفرعي: ${totalPrice.toFixed(2)} ريال
🚚 الشحن: ${shippingCost === 0 ? 'مجاني' : `${shippingCost} ريال`}
📋 ضريبة القيمة المضافة (15%): ${tax.toFixed(2)} ريال
💵 *المجموع الكلي: ${finalTotal.toFixed(2)} ريال*

شكراً لكم!`;
    } else {
      message = `Hello! I would like to order the following products:

🛒 *Order Details:*`;
      
      items.forEach((item, index) => {
        message += `
${index + 1}. ${item.name_en}
   💰 Price: ${item.price} SAR
   🔢 Quantity: ${item.quantity}
   💵 Subtotal: ${(item.price * item.quantity).toFixed(2)} SAR`;
      });
      
      message += `

📊 *Order Summary:*
💰 Subtotal: ${totalPrice.toFixed(2)} SAR
🚚 Shipping: ${shippingCost === 0 ? 'Free' : `${shippingCost} SAR`}
📋 VAT (15%): ${tax.toFixed(2)} SAR
💵 *Total: ${finalTotal.toFixed(2)} SAR*

Thank you!`;
    }
    
    return encodeURIComponent(message);
  };

  const handleWhatsAppCheckout = () => {
    if (!whatsappNumber) {
      alert(language === 'ar' 
        ? 'رقم الواتساب غير مُكوَّن. يرجى المحاولة لاحقاً أو التواصل مع الإدارة.'
        : 'WhatsApp number not configured. Please try again later or contact support.'
      );
      return;
    }

    if (items.length === 0) {
      alert(language === 'ar' 
        ? 'العربة فارغة'
        : 'Cart is empty'
      );
      return;
    }

    const encodedMessage = generateWhatsAppCartMessage();
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <NeumorphicCard className="w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="p-6 flex-shrink-0">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3 rtl:space-x-reverse">
              <ShoppingBag className="w-6 h-6 text-gray-700" />
              <h2 className="text-2xl font-bold text-gray-800">{t('nav.cart')}</h2>
            </div>
            <NeumorphicButton onClick={onClose} variant="secondary" size="sm">
              <X className="w-5 h-5" />
            </NeumorphicButton>
          </div>

        </div>
        
        {/* Scrollable Cart Items */}
        <div className="flex-1 overflow-y-auto px-6">
          {/* Cart Items */}
          <div className="space-y-4">
            {items.length === 0 ? (
              <NeumorphicCard inset className="p-8 text-center">
                <ShoppingBag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">{t('cart.cartEmpty')}</p>
              </NeumorphicCard>
            ) : (
              items.map((item) => (
                <NeumorphicCard key={item.id} className="p-4">
                  <div className="flex items-center space-x-4 rtl:space-x-reverse">
                    {/* Product Image */}
                    <NeumorphicCard className="w-16 h-16 overflow-hidden flex-shrink-0" inset>
                      <img
                        src={item.image}
                        alt={language === 'ar' ? item.name_ar : item.name_en}
                        className="w-full h-full object-cover"
                      />
                    </NeumorphicCard>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-800 truncate">
                        {language === 'ar' ? item.name_ar : item.name_en}
                      </h3>
                      <p className="text-gray-600">
                        {item.price} {t('common.currency')}
                      </p>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                      <NeumorphicButton
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        variant="secondary"
                        size="sm"
                      >
                        <Minus className="w-4 h-4" />
                      </NeumorphicButton>
                      
                      <NeumorphicCard inset className="px-3 py-1">
                        <span className="font-semibold">{item.quantity}</span>
                      </NeumorphicCard>
                      
                      <NeumorphicButton
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        variant="secondary"
                        size="sm"
                      >
                        <Plus className="w-4 h-4" />
                      </NeumorphicButton>
                      
                      <NeumorphicButton
                        onClick={() => removeFromCart(item.id)}
                        variant="danger"
                        size="sm"
                      >
                        <X className="w-4 h-4" />
                      </NeumorphicButton>
                    </div>
                  </div>
                </NeumorphicCard>
              ))
            )}
          </div>
        </div>

        {/* Fixed Footer with Totals and Actions */}
        <div className="p-6 flex-shrink-0 border-t border-gray-200">
          {/* Cart Total and Actions */}
          {items.length > 0 && (
            <div>
              {/* Order Summary */}
              <NeumorphicCard className="mb-4 p-4" inset>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-700">
                    <span>{isRTL ? 'المجموع الفرعي' : 'Subtotal'}</span>
                    <span>{totalPrice.toFixed(2)} {t('common.currency')}</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>{isRTL ? 'الشحن' : 'Shipping'}</span>
                    <span>
                      {totalPrice >= 200 
                        ? (isRTL ? 'مجاني' : 'Free')
                        : `25 ${t('common.currency')}`
                      }
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>{isRTL ? 'ضريبة القيمة المضافة (15%)' : 'VAT (15%)'}</span>
                    <span>{(totalPrice * 0.15).toFixed(2)} {t('common.currency')}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-gray-800 border-t border-gray-200 pt-2">
                    <span>{isRTL ? 'المجموع الكلي' : 'Total'}</span>
                    <span>{(totalPrice + (totalPrice >= 200 ? 0 : 25) + (totalPrice * 0.15)).toFixed(2)} {t('common.currency')}</span>
                  </div>
                </div>
              </NeumorphicCard>

              <div className="flex items-center justify-between mb-4">
                <span className="text-xl font-semibold text-gray-800">
                  {t('cart.total')}:
                </span>
                <span className="text-2xl font-bold text-gray-800">
                  {totalPrice.toFixed(2)} {t('common.currency')}
                </span>
              </div>
              
              <div className="space-y-3">
                {/* WhatsApp Checkout Button - Only show if enabled */}
                {enableWhatsappCheckout && (
                  <NeumorphicButton
                    onClick={handleWhatsAppCheckout}
                    disabled={!whatsappNumber}
                    variant="success"
                    className="w-full flex items-center justify-center space-x-2 rtl:space-x-reverse"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>
                      {!whatsappNumber 
                        ? (isRTL ? 'الواتساب غير متاح' : 'WhatsApp Unavailable')
                        : (isRTL ? 'اطلب عبر واتساب' : 'Order via WhatsApp')
                      }
                    </span>
                  </NeumorphicButton>
                )}
                
                {/* Standard Checkout and Clear Cart */}
                <div className={`flex space-x-3 rtl:space-x-reverse ${!enableStandardCheckout ? 'justify-center' : ''}`}>
                  <NeumorphicButton
                    onClick={clearCart}
                    variant="danger"
                    className={enableStandardCheckout ? "flex-1" : ""}
                  >
                    {t('cart.remove')}
                  </NeumorphicButton>
                  {/* Standard Checkout Button - Only show if enabled */}
                  {enableStandardCheckout && (
                    <NeumorphicButton
                      onClick={handleCheckout}
                      variant="success"
                      className="flex-1"
                    >
                      {t('cart.checkout')}
                    </NeumorphicButton>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </NeumorphicCard>
    </div>
  );
};
import React from "react";
import { Plus, MessageCircle, Minus } from "lucide-react";
import { Product } from "../types/Product";
import { useLanguage } from "../contexts/LanguageContext";
import { useCart } from "../contexts/CartContext";
import { NeumorphicCard } from "./NeumorphicCard";
import { NeumorphicButton } from "./NeumorphicButton";
import { useState } from "react";

interface ProductDetailProps {
  product: Product | null;
  onClose: () => void;
}

const ProductDetail: React.FC<ProductDetailProps> = ({ product, onClose }) => {
  const { language, t, whatsappNumber, enableWhatsappCheckout } = useLanguage();
  const { addToCart } = useCart();
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [specialRequests, setSpecialRequests] = useState('');

  // Early return if product is null
  if (!product) {
    return null;
  }

  const handleAddToCart = () => {
    addToCart(product);
  };

  const generateWhatsAppMessage = () => {
    const productName = language === 'ar' ? product.name_ar : product.name_en;
    const productDescription = language === 'ar' ? product.description_ar : product.description_en;
    const totalPrice = (product.price * selectedQuantity).toFixed(2);
    const currency = language === 'ar' ? 'ريال سعودي' : 'SAR';
    
    let message = '';
    
    if (language === 'ar') {
      message = `مرحباً! أود طلب المنتج التالي:

📦 المنتج: ${productName}
📝 الوصف: ${productDescription}
💰 السعر: ${product.price} ريال سعودي
🔢 الكمية: ${selectedQuantity}
💵 المجموع: ${totalPrice} ${currency}`;
      
      if (specialRequests.trim()) {
        message += `
📋 طلبات خاصة: ${specialRequests}`;
      }
      
      message += `

شكراً لكم!`;
    } else {
      message = `Hello! I would like to order the following product:

📦 Product: ${productName}
📝 Description: ${productDescription}
💰 Price: ${product.price} SAR
🔢 Quantity: ${selectedQuantity}
💵 Total: ${totalPrice} ${currency}`;
      
      if (specialRequests.trim()) {
        message += `
📋 Special Requests: ${specialRequests}`;
      }
      
      message += `

Thank you!`;
    }
    
    return encodeURIComponent(message);
  };

  const handleWhatsAppOrder = () => {
    if (!whatsappNumber) {
      alert(language === 'ar' 
        ? 'رقم الواتساب غير مُكوَّن. يرجى المحاولة لاحقاً أو التواصل مع الإدارة.'
        : 'WhatsApp number not configured. Please try again later or contact support.'
      );
      return;
    }

    const encodedMessage = generateWhatsAppMessage();
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity >= 1 && newQuantity <= product.stock_quantity) {
      setSelectedQuantity(newQuantity);
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <NeumorphicCard className="w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-600 hover:text-gray-900"
        >
          ✕
        </button>

        {/* Product content */}
        <div className="flex flex-col md:flex-row gap-6">
          {/* Product image */}
          <div className="flex-shrink-0">
            <img
              src={product.image}
              alt={language === 'ar' ? product.name_ar : product.name_en}
              className="w-80 h-80 object-cover rounded-xl shadow"
            />
          </div>

          {/* Product info */}
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold">
              {language === 'ar' ? product.name_ar : product.name_en}
            </h2>
            <p className="text-gray-600">
              {language === 'ar' ? product.description_ar : product.description_en}
            </p>
            <p className="text-lg font-semibold">
              {product.price} {t('common.currency')}
            </p>
            <p className="text-sm text-gray-500">
              {language === 'ar' ? 'الفئة:' : 'Category:'} {t(`categories.${product.category}`)}
            </p>
            
            {/* Stock Information */}
            <p className="text-sm text-gray-500">
              {product.stock_quantity > 0 ? (
                <span className="text-green-600">
                  {language === 'ar' 
                    ? `متوفر: ${product.stock_quantity}` 
                    : `In Stock: ${product.stock_quantity}`
                  }
                </span>
              ) : (
                <span className="text-red-600">
                  {language === 'ar' ? 'غير متوفر' : 'Out of Stock'}
                </span>
              )}
            </p>

            {/* Quantity Selector */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'ar' ? 'الكمية' : 'Quantity'}
              </label>
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                <NeumorphicButton
                  onClick={() => handleQuantityChange(selectedQuantity - 1)}
                  disabled={selectedQuantity <= 1}
                  variant="secondary"
                  size="sm"
                >
                  <Minus className="w-4 h-4" />
                </NeumorphicButton>
                
                <NeumorphicCard inset className="px-4 py-2">
                  <span className="font-semibold text-lg">{selectedQuantity}</span>
                </NeumorphicCard>
                
                <NeumorphicButton
                  onClick={() => handleQuantityChange(selectedQuantity + 1)}
                  disabled={selectedQuantity >= product.stock_quantity}
                  variant="secondary"
                  size="sm"
                >
                  <Plus className="w-4 h-4" />
                </NeumorphicButton>
              </div>
            </div>

            {/* Special Requests */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'ar' ? 'طلبات خاصة (اختياري)' : 'Special Requests (Optional)'}
              </label>
              <NeumorphicCard inset className="p-1">
                <textarea
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  rows={3}
                  className="w-full bg-transparent border-none outline-none text-gray-700 p-3 resize-none"
                  placeholder={language === 'ar' 
                    ? 'أي ملاحظات أو طلبات خاصة...' 
                    : 'Any special notes or requests...'
                  }
                />
              </NeumorphicCard>
            </div>

            {/* Total Price Display */}
            <div className="mt-6 p-4 bg-gray-50 rounded-2xl">
              <div className="flex justify-between items-center">
                <span className="text-lg font-medium text-gray-700">
                  {language === 'ar' ? 'المجموع:' : 'Total:'}
                </span>
                <span className="text-2xl font-bold text-gray-800">
                  {(product.price * selectedQuantity).toFixed(2)} {t('common.currency')}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 space-y-3">
              {/* WhatsApp Order Button - Only show if enabled */}
              {enableWhatsappCheckout && (
                <NeumorphicButton
                  onClick={handleWhatsAppOrder}
                  disabled={product.stock_quantity <= 0 || !whatsappNumber}
                  variant="success"
                  className="w-full flex items-center justify-center space-x-2 rtl:space-x-reverse"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>
                    {!whatsappNumber 
                      ? (language === 'ar' ? 'الواتساب غير متاح' : 'WhatsApp Unavailable')
                      : (language === 'ar' ? 'اطلب عبر واتساب' : 'Order via WhatsApp')
                    }
                  </span>
                </NeumorphicButton>
              )}
              
              {/* Add to Cart Button */}
              <NeumorphicButton
                onClick={handleAddToCart}
                disabled={product.stock_quantity <= 0}
                variant={product.stock_quantity > 0 ? 'primary' : 'secondary'}
                className="w-full flex items-center justify-center space-x-2 rtl:space-x-reverse"
              >
                <Plus className="w-5 h-5" />
                <span>{t('product.addToCart')}</span>
              </NeumorphicButton>
            </div>
          </div>
        </div>
      </NeumorphicCard>
    </div>
  );
};

export default ProductDetail;

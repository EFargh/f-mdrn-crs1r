import React from 'react';
import { Star, Plus, MessageCircle } from 'lucide-react';
import { Product } from '../types/Product';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import { NeumorphicCard } from './NeumorphicCard';
import { NeumorphicButton } from './NeumorphicButton';

interface ProductCardProps {
  product: Product;
  onClick: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onClick }) => {
  const { language, t, whatsappNumber, enableWhatsappCheckout } = useLanguage();
  const { addToCart } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product);
  };

  const handleWhatsAppOrder = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!whatsappNumber) {
      alert(language === 'ar' 
        ? 'رقم الواتساب غير مُكوَّن. يرجى المحاولة لاحقاً أو التواصل مع الإدارة.'
        : 'WhatsApp number not configured. Please try again later or contact support.'
      );
      return;
    }
    
    const productName = language === 'ar' ? product.name_ar : product.name_en;
    const productDescription = language === 'ar' ? product.description_ar : product.description_en;
    const currency = language === 'ar' ? 'ريال سعودي' : 'SAR';
    
    let message = '';
    
    if (language === 'ar') {
      message = `مرحباً! أود الاستفسار عن المنتج التالي:

📦 المنتج: ${productName}
📝 الوصف: ${productDescription}
💰 السعر: ${product.price} ريال سعودي

شكراً لكم!`;
    } else {
      message = `Hello! I would like to inquire about the following product:

📦 Product: ${productName}
📝 Description: ${productDescription}
💰 Price: ${product.price} SAR

Thank you!`;
    }
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };
  return (
    <NeumorphicCard className="overflow-hidden cursor-pointer group">
      <div onClick={onClick} className="p-6">
        {/* Product Image */}
        <div className="relative mb-4">
          <NeumorphicCard className="aspect-square overflow-hidden" inset>
            <img
              src={product.image}
              alt={language === 'ar' ? product.name_ar : product.name_en}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </NeumorphicCard>
          {!product.in_stock && (
            <div className="absolute inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center rounded-3xl">
              <span className="text-white font-semibold">
                {language === 'ar' ? 'غير متوفر' : 'Out of Stock'}
              </span>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-800 text-lg leading-tight">
            {language === 'ar' ? product.name_ar : product.name_en}
          </h3>
          
          <p className="text-gray-600 text-sm line-clamp-2">
            {language === 'ar' ? product.description_ar : product.description_en}
          </p>

          {/* Rating */}
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.floor(product.rating)
                      ? 'text-yellow-400 fill-current'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-gray-600">
              ({product.reviews})
            </span>
          </div>

          {/* Price and Actions */}
          <div className="flex items-center justify-between pt-2 mb-3">
            <div className="text-xl font-bold text-gray-800">
              {product.price} {t('common.currency')}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-2 rtl:space-x-reverse">
            {/* WhatsApp Button - Only show if enabled */}
            {enableWhatsappCheckout && (
              <NeumorphicButton
                onClick={handleWhatsAppOrder}
                disabled={product.stock_quantity <= 0 || !whatsappNumber}
                variant="success"
                size="sm"
                className="flex-1 flex items-center justify-center space-x-1 rtl:space-x-reverse"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="hidden sm:inline text-xs">
                  {!whatsappNumber 
                    ? (language === 'ar' ? 'غير متاح' : 'N/A')
                    : (language === 'ar' ? 'واتساب' : 'WhatsApp')
                  }
                </span>
              </NeumorphicButton>
            )}
            
            <NeumorphicButton
              onClick={handleAddToCart}
              disabled={product.stock_quantity <= 0}
              variant={product.stock_quantity > 0 ? 'primary' : 'secondary'}
              size="sm"
              className={`${enableWhatsappCheckout ? 'flex-1' : 'w-full'} flex items-center justify-center space-x-1 rtl:space-x-reverse`}
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline text-xs">{t('product.addToCart')}</span>
            </NeumorphicButton>
          </div>

          {/* Stock Information */}
          <div className="mt-2 text-sm">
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
          </div>
        </div>
      </div>
    </NeumorphicCard>
  );
};
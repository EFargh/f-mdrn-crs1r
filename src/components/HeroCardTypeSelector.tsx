import React from 'react';
import { Plus, Package, Palette, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { NeumorphicButton } from './NeumorphicButton';
import { NeumorphicCard } from './NeumorphicCard';

interface HeroCardTypeSelectorProps {
  onSelectType: (type: 'traditional' | 'product') => void;
  onClose: () => void;
}

export const HeroCardTypeSelector: React.FC<HeroCardTypeSelectorProps> = ({
  onSelectType,
  onClose,
}) => {
  const { isRTL } = useLanguage();
  
  console.log('🎨 HeroCardTypeSelector rendered');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow-xl">
        <div className="p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800">
              {isRTL ? 'اختر نوع البطاقة' : 'Choose Card Type'}
            </h2>
            <NeumorphicButton
              onClick={onClose}
              variant="secondary"
              size="sm"
            >
              <X className="w-4 h-4" />
            </NeumorphicButton>
          </div>

          {/* Description */}
          <p className="text-gray-600 mb-8 text-center">
            {isRTL 
              ? 'اختر كيفية إنشاء بطاقة البطل الجديدة'
              : 'Choose how you want to create your new hero card'
            }
          </p>

          {/* Card Type Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Traditional Card Option */}
            <div 
              className="p-6 cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 border-2 border-transparent hover:border-blue-200 bg-gray-50 rounded-lg"
              onClick={() => {
                console.log('🎨 Traditional card clicked');
                onSelectType('traditional');
              }}
            >
              <div className="text-center">
                <div className="mb-4 flex justify-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-full flex items-center justify-center">
                    <Palette className="w-8 h-8 text-white" />
                  </div>
                </div>
                
                <h3 className="text-xl font-bold text-gray-800 mb-3">
                  {isRTL ? 'بطاقة تقليدية' : 'Traditional Card'}
                </h3>
                
                <p className="text-gray-600 mb-4">
                  {isRTL 
                    ? 'أنشئ بطاقة مخصصة بالكامل مع تحكم كامل في المحتوى والتصميم'
                    : 'Create a fully custom card with complete control over content and design'
                  }
                </p>

                <div className="space-y-2 text-sm text-gray-500">
                  <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>{isRTL ? 'تحكم كامل في المحتوى' : 'Full content control'}</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>{isRTL ? 'تصميم مرن' : 'Flexible design'}</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>{isRTL ? 'للعروض العامة' : 'For general promotions'}</span>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg font-medium flex items-center justify-center">
                    <Plus className="w-4 h-4 mr-2" />
                    {isRTL ? 'إنشاء بطاقة تقليدية' : 'Create Traditional'}
                  </div>
                </div>
              </div>
            </div>

            {/* Product-Based Card Option */}
            <div 
              className="p-6 cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 border-2 border-transparent hover:border-green-200 bg-gray-50 rounded-lg"
              onClick={() => {
                console.log('🎨 Product card clicked');
                onSelectType('product');
              }}
            >
              <div className="text-center">
                <div className="mb-4 flex justify-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                    <Package className="w-8 h-8 text-white" />
                  </div>
                </div>
                
                <h3 className="text-xl font-bold text-gray-800 mb-3">
                  {isRTL ? 'بطاقة منتج' : 'Product Card'}
                </h3>
                
                <p className="text-gray-600 mb-4">
                  {isRTL 
                    ? 'اختر منتج وسيتم ملء النموذج تلقائياً ببيانات المنتج مع إمكانية تخصيص العروض'
                    : 'Choose a product and the form will be pre-filled with product data plus special offers'
                  }
                </p>

                <div className="space-y-2 text-sm text-gray-500">
                  <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>{isRTL ? 'ملء تلقائي للبيانات' : 'Auto-filled data'}</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>{isRTL ? 'عروض وخصومات' : 'Special offers & discounts'}</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>{isRTL ? 'زر إضافة للسلة' : 'Add to cart button'}</span>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="w-full px-4 py-2 bg-green-600 text-white rounded-lg font-medium flex items-center justify-center">
                    <Package className="w-4 h-4 mr-2" />
                    {isRTL ? 'إنشاء بطاقة منتج' : 'Create Product Card'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Help Text */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800 text-center">
              {isRTL 
                ? '💡 يمكنك تغيير نوع البطاقة لاحقاً من خلال تعديل إعدادات نوع الإجراء'
                : '💡 You can change the card type later by modifying the CTA type settings'
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

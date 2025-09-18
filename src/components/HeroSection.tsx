import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Star, Clock, MapPin, ShoppingCart, Package } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import { NeumorphicButton } from './NeumorphicButton';
import { NeumorphicCard } from './NeumorphicCard';
import { Product } from '../types/Product';

interface HeroSlide {
  id: string;
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
  description: string;
  descriptionAr: string;
  offer: string;
  offerAr: string;
  discount: string;
  discountAr: string;
  image: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  hours?: string;
  hoursAr?: string;
  rating?: number;
  reviews?: number;
  location?: string;
  locationAr?: string;
  productId?: string;
  discountPercentage?: number;
  originalPrice?: number;
  specialPrice?: number;
  showAddToCart?: boolean;
  ctaType?: string;
}

const heroSlides: HeroSlide[] = [
  {
    id: '1',
    title: 'Fresh Fruit Shop',
    titleAr: 'متجر الفواكه الطازجة',
    subtitle: 'Open Everyday',
    subtitleAr: 'مفتوح كل يوم',
    description: 'Fresh fruits delivered to your doorstep with premium quality and amazing prices',
    descriptionAr: 'فواكه طازجة تُسلم إلى باب منزلك بجودة عالية وأسعار مذهلة',
    offer: 'Special Offer',
    offerAr: 'عرض خاص',
    discount: 'Up to 50% OFF',
    discountAr: 'خصم يصل إلى 50%',
    image: 'https://images.pexels.com/photos/143133/pexels-photo-143133.jpeg?auto=compress&cs=tinysrgb&w=500',
    backgroundColor: 'from-orange-400 to-yellow-500',
    textColor: 'text-white',
    accentColor: 'bg-orange-600',
    hours: '8:00am - 7:30pm',
    hoursAr: '8:00 ص - 7:30 م',
    rating: 4.8,
    reviews: 234,
    location: 'Downtown Store',
    locationAr: 'المتجر الرئيسي'
  },
  {
    id: '2',
    title: 'Electronics Hub',
    titleAr: 'مركز الإلكترونيات',
    subtitle: 'Latest Technology',
    subtitleAr: 'أحدث التقنيات',
    description: 'Discover the latest gadgets and electronics with cutting-edge technology',
    descriptionAr: 'اكتشف أحدث الأجهزة والإلكترونيات بأحدث التقنيات',
    offer: 'Tech Sale',
    offerAr: 'تخفيضات التقنية',
    discount: 'Up to 30% OFF',
    discountAr: 'خصم يصل إلى 30%',
    image: 'https://images.pexels.com/photos/607812/pexels-photo-607812.jpeg?auto=compress&cs=tinysrgb&w=500',
    backgroundColor: 'from-blue-500 to-purple-600',
    textColor: 'text-white',
    accentColor: 'bg-blue-600',
    rating: 4.7,
    reviews: 189
  },
  {
    id: '3',
    title: 'Fashion Store',
    titleAr: 'متجر الأزياء',
    subtitle: 'Trendy Collection',
    subtitleAr: 'مجموعة عصرية',
    description: 'Stay stylish with our latest fashion collection for every occasion',
    descriptionAr: 'ابق أنيقاً مع مجموعتنا الأحدث من الأزياء لكل المناسبات',
    offer: 'Fashion Week',
    offerAr: 'أسبوع الموضة',
    discount: 'Up to 40% OFF',
    discountAr: 'خصم يصل إلى 40%',
    image: 'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=500',
    backgroundColor: 'from-pink-400 to-rose-500',
    textColor: 'text-white',
    accentColor: 'bg-pink-600',
    rating: 4.6,
    reviews: 156
  }
];

export const HeroSection: React.FC = () => {
  const { isRTL } = useLanguage();
  const { addToCart } = useCart();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [heroCards, setHeroCards] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<{ [key: string]: Product }>({});

  // Load hero cards from database
  useEffect(() => {
    loadHeroCards();
    
    // Listen for hero card updates
    const handleHeroUpdate = () => {
      loadHeroCards();
    };
    
    // Add event listener for hero card updates
    window.addEventListener('heroCardsUpdated', handleHeroUpdate);
    
    // Cleanup
    return () => {
      window.removeEventListener('heroCardsUpdated', handleHeroUpdate);
    };
  }, []);

  const loadHeroCards = async () => {
    try {
      setLoading(true);
      console.log('🚀 Loading hero cards from database...');
      
      // If no Supabase URL, fallback immediately
      if (!import.meta.env.VITE_SUPABASE_URL) {
        console.log('⚠️ No Supabase URL configured, using fallback slides');
        setHeroCards(heroSlides);
        return;
      }

      console.log('🔧 Environment check:', {
        hasUrl: !!import.meta.env.VITE_SUPABASE_URL,
        hasKey: !!import.meta.env.VITE_SUPABASE_ANON_KEY,
        url: import.meta.env.VITE_SUPABASE_URL?.substring(0, 30) + '...'
      });

      // First try direct Supabase client approach
      try {
        console.log('🎯 Attempting direct database connection...');
        const { supabase } = await import('../lib/supabase');
        
        const { data: heroCardsData, error } = await supabase
          .from('hero_cards')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });

        if (error) {
          console.log('❌ Direct database error:', error);
          throw error;
        }

        if (heroCardsData && heroCardsData.length > 0) {
          console.log('✅ Found hero cards via direct connection:', heroCardsData.length);
          
          // Convert database format to component format
          const convertedCards = heroCardsData.map((card: any) => ({
            id: card.id,
            title: card.title_en,
            titleAr: card.title_ar,
            subtitle: card.subtitle_en,
            subtitleAr: card.subtitle_ar,
            description: card.description_en,
            descriptionAr: card.description_ar,
            offer: card.offer_en,
            offerAr: card.offer_ar,
            discount: card.discount_en,
            discountAr: card.discount_ar,
            image: card.image,
            backgroundColor: card.background_color,
            textColor: card.text_color,
            accentColor: card.accent_color,
            hours: card.hours_en,
            hoursAr: card.hours_ar,
            rating: card.rating,
            reviews: card.reviews,
            location: card.location_en,
            locationAr: card.location_ar,
            productId: card.product_id,
            discountPercentage: card.discount_percentage,
            originalPrice: card.original_price,
            specialPrice: card.special_price,
            showAddToCart: card.show_add_to_cart,
            ctaType: card.cta_type,
          }));
          
          setHeroCards(convertedCards);
          console.log('✅ Hero cards loaded successfully from database via direct connection');
          
          // Load associated products
          await loadAssociatedProducts(convertedCards);
          return;
        } else {
          console.log('⚠️ No active hero cards found in database');
        }
      } catch (dbError) {
        console.log('❌ Direct database connection failed, trying API fallback:', dbError);
        
        // Fallback to API approach
        console.log('📍 Trying API URL:', `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/hero-management/active`);
        
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/hero-management/active`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY || '',
            },
          }
        );

        console.log('📡 API Response status:', response.status);
        console.log('📡 API Response ok:', response.ok);

        if (!response.ok) {
          console.log('❌ API call failed with status:', response.status);
          const errorText = await response.text();
          console.log('❌ API Error response:', errorText);
          throw new Error(`API call failed: ${response.status} ${response.statusText}`);
        }

        const result = await response.json();
        console.log('📊 API Response:', result);
        
        if (result.success && result.heroCards && result.heroCards.length > 0) {
          console.log('✅ Found hero cards via API:', result.heroCards.length);
          // Convert database format to component format
          const convertedCards = result.heroCards.map((card: any) => ({
            id: card.id,
            title: card.title_en,
            titleAr: card.title_ar,
            subtitle: card.subtitle_en,
            subtitleAr: card.subtitle_ar,
            description: card.description_en,
            descriptionAr: card.description_ar,
            offer: card.offer_en,
            offerAr: card.offer_ar,
            discount: card.discount_en,
            discountAr: card.discount_ar,
            image: card.image,
            backgroundColor: card.background_color,
            textColor: card.text_color,
            accentColor: card.accent_color,
            hours: card.hours_en,
            hoursAr: card.hours_ar,
            rating: card.rating,
            reviews: card.reviews,
            location: card.location_en,
            locationAr: card.location_ar,
            productId: card.product_id,
            discountPercentage: card.discount_percentage,
            originalPrice: card.original_price,
            specialPrice: card.special_price,
            showAddToCart: card.show_add_to_cart,
            ctaType: card.cta_type,
          }));
          
          setHeroCards(convertedCards);
          console.log('✅ Hero cards loaded successfully from API');
          
          // Load associated products
          await loadAssociatedProducts(convertedCards);
          return;
        }
      }

      // If we reach here, both methods failed or returned no data
      console.log('⚠️ No hero cards found via database or API, using fallback slides');
      setHeroCards(heroSlides);
      
    } catch (error) {
      console.error('💥 Error loading hero cards:', error);
      console.log('🔄 Falling back to default hero slides');
      // Fallback to default slides on error
      setHeroCards(heroSlides);
    } finally {
      setLoading(false);
    }
  };

  // Load products associated with hero cards
  const loadAssociatedProducts = async (cards: HeroSlide[]) => {
    const productIds = cards
      .filter(card => card.productId)
      .map(card => card.productId!)
      .filter((id, index, array) => array.indexOf(id) === index); // Remove duplicates

    if (productIds.length === 0) return;

    try {
      console.log('🛍️ Loading associated products:', productIds);
      const { supabase } = await import('../lib/supabase');
      
      const { data: productsData, error } = await supabase
        .from('products')
        .select('*')
        .in('id', productIds);

      if (error) {
        console.error('Error loading associated products:', error);
        return;
      }

      if (productsData) {
        const productsMap: { [key: string]: Product } = {};
        productsData.forEach((product: any) => {
          productsMap[product.id] = product;
        });
        setProducts(productsMap);
        console.log('✅ Associated products loaded:', productsData.length);
      }
    } catch (error) {
      console.error('Error loading associated products:', error);
    }
  };

  // Handle add to cart for hero card products
  const handleAddToCart = async (heroCard: HeroSlide) => {
    if (!heroCard.productId || !products[heroCard.productId]) {
      console.error('Product not found for hero card');
      return;
    }

    const product = products[heroCard.productId];
    
    // Create a product object with special pricing if available
    const productToAdd: Product = {
      ...product,
      price: heroCard.specialPrice && heroCard.specialPrice > 0 ? heroCard.specialPrice : product.price,
    };

    try {
      await addToCart(productToAdd);
      console.log('✅ Product added to cart from hero card');
    } catch (error) {
      console.error('Error adding product to cart:', error);
    }
  };

  // Handle view products action
  const handleViewProducts = (heroCard: HeroSlide) => {
    if (heroCard.ctaType === 'product' && heroCard.productId) {
      // Navigate to product detail (you might want to implement this)
      console.log('Navigate to product:', heroCard.productId);
      // Example: window.location.href = `/product/${heroCard.productId}`;
    } else if (heroCard.ctaType === 'category') {
      // Navigate to category page
      console.log('Navigate to category');
      // Example: window.location.href = `/category/${heroCard.category}`;
    } else {
      // General shop navigation
      console.log('Navigate to shop');
      // Example: window.location.href = '/shop';
    }
  };

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying || heroCards.length === 0) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroCards.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, heroCards.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroCards.length);
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroCards.length) % heroCards.length);
    setIsAutoPlaying(false);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
  };

  // Show loading state
  if (loading) {
    return (
      <section className="relative w-full h-[300px] md:h-[350px] lg:h-[400px] overflow-hidden">
        <NeumorphicCard className="w-full h-full flex items-center justify-center" hover={false}>
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-xl text-gray-600">Loading hero section...</p>
          </div>
        </NeumorphicCard>
      </section>
    );
  }

  // Show empty state if no cards
  if (heroCards.length === 0) {
    return null;
  }

  const currentSlideData = heroCards[currentSlide];

  return (
    <section className="relative w-full h-[350px] md:h-[350px] lg:h-[400px] overflow-hidden">
      {/* Main Hero Card */}
      <NeumorphicCard 
        className={`w-full h-full relative overflow-hidden ${isRTL ? 'font-ar' : 'font-en'}`}
        hover={false}
      >
        {/* Background with Gradient */}
        <div 
          className={`absolute inset-0 bg-gradient-to-br ${currentSlideData.backgroundColor} transition-all duration-1000`}
        >
          {/* Decorative Elements */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-10 right-10 w-32 h-32 bg-white rounded-full opacity-30"></div>
            <div className="absolute bottom-20 left-10 w-24 h-24 bg-white rounded-full opacity-20"></div>
            <div className="absolute top-1/2 right-1/4 w-16 h-16 bg-white rounded-full opacity-25"></div>
          </div>

          {/* Content */}
          <div className="relative z-10 h-full flex items-center">
            <div className={`container mx-auto px-2 sm:px-4 flex items-center ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
              {/* Left Content */}
              <div className={`flex-1 ${isRTL ? 'text-right pr-2 sm:pr-4 lg:pr-8' : 'text-left pl-2 sm:pl-4 lg:pl-8'}`}>
                {/* Category Badge */}
                <div className={`inline-block ${currentSlideData.accentColor} text-white px-4 py-2 rounded-full text-sm font-medium mb-4`}>
                  {isRTL ? currentSlideData.titleAr : currentSlideData.title}
                </div>

                {/* Subtitle */}
                <h2 className={`text-lg sm:text-xl md:text-2xl font-bold ${currentSlideData.textColor} mb-1`}>
                  {isRTL ? currentSlideData.subtitleAr : currentSlideData.subtitle}
                </h2>

                {/* Description */}
                <p className={`text-sm sm:text-base ${currentSlideData.textColor} opacity-90 mb-3 max-w-sm sm:max-w-md`}>
                  {isRTL ? currentSlideData.descriptionAr : currentSlideData.description}
                </p>

                {/* Offer Section */}
                <div className="mb-3">
                  <div className={`inline-block ${currentSlideData.accentColor} text-white px-2 py-1 rounded-full text-xs font-medium mb-1`}>
                    {isRTL ? currentSlideData.offerAr : currentSlideData.offer}
                  </div>
                  <div className={`text-xl sm:text-2xl md:text-3xl font-bold ${currentSlideData.textColor}`}>
                    {isRTL ? currentSlideData.discountAr : currentSlideData.discount}
                  </div>
                </div>

                {/* Special Price Display for Product Hero Cards */}
                {currentSlideData.ctaType === 'product' && 
                 currentSlideData.productId && 
                 products[currentSlideData.productId] && 
                 currentSlideData.specialPrice && 
                 currentSlideData.specialPrice !== currentSlideData.originalPrice && (
                  <div className="mb-4 p-3 bg-white/20 backdrop-blur-sm rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm text-white/80">
                          {isRTL ? 'السعر الأصلي' : 'Original Price'}
                        </div>
                        <div className="text-lg text-white line-through">
                          ${currentSlideData.originalPrice?.toFixed(2)}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-white/80">
                          {isRTL ? 'السعر الخاص' : 'Special Price'}
                        </div>
                        <div className="text-xl font-bold text-white">
                          ${currentSlideData.specialPrice.toFixed(2)}
                        </div>
                      </div>
                      {currentSlideData.discountPercentage && currentSlideData.discountPercentage > 0 && (
                        <div className="bg-red-500 text-white px-2 py-1 rounded-full text-sm font-bold">
                          -{currentSlideData.discountPercentage}%
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Additional Info */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {currentSlideData.hours && (
                    <div className="flex items-center space-x-1 rtl:space-x-reverse">
                      <Clock className="w-3 h-3 text-white" />
                      <span className="text-white text-xs">
                        {isRTL ? currentSlideData.hoursAr : currentSlideData.hours}
                      </span>
                    </div>
                  )}
                  
                  {currentSlideData.rating && (
                    <div className="flex items-center space-x-1 rtl:space-x-reverse">
                      <Star className="w-3 h-3 text-yellow-300 fill-current" />
                      <span className="text-white text-xs">
                        {currentSlideData.rating} ({currentSlideData.reviews})
                      </span>
                    </div>
                  )}

                  {currentSlideData.location && (
                    <div className="flex items-center space-x-1 rtl:space-x-reverse">
                      <MapPin className="w-3 h-3 text-white" />
                      <span className="text-white text-xs">
                        {isRTL ? currentSlideData.locationAr : currentSlideData.location}
                      </span>
                    </div>
                  )}
                </div>

                 {/* CTA Buttons */}
                 <div className={`flex flex-wrap gap-2 ${isRTL ? 'justify-end' : 'justify-start'}`}>
                  {/* Show Add to Cart button if product is associated and enabled */}
                  {currentSlideData.ctaType === 'product' && 
                   currentSlideData.productId && 
                   currentSlideData.showAddToCart && 
                   products[currentSlideData.productId] ? (
                     <>
                       <NeumorphicButton
                         variant="primary"
                         size="sm"
                         className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-gray-800"
                         onClick={() => handleViewProducts(currentSlideData)}
                       >
                         <Package className="w-3 h-3 mr-1" />
                         <span className="hidden sm:inline">{isRTL ? 'عرض المنتج' : 'View Product'}</span>
                         <span className="sm:hidden">{isRTL ? 'عرض' : 'View'}</span>
                       </NeumorphicButton>
                       
                       <NeumorphicButton
                         variant="secondary"
                         size="sm"
                         className="bg-white text-gray-800 hover:bg-gray-50"
                         onClick={() => handleAddToCart(currentSlideData)}
                       >
                         <ShoppingCart className="w-3 h-3 mr-1" />
                         <span className="hidden sm:inline">{isRTL ? 'أضف للسلة' : 'Add to Cart'}</span>
                         <span className="sm:hidden">{isRTL ? 'أضف' : 'Add'}</span>
                       </NeumorphicButton>
                     </>
                  ) : (
                    // Default buttons for general hero cards
                    <>
                      <NeumorphicButton
                        variant="secondary"
                        size="sm"
                        className="bg-white text-gray-800 hover:bg-gray-50"
                        onClick={() => handleViewProducts(currentSlideData)}
                      >
                        <span className="hidden sm:inline">{isRTL ? 'تسوق الآن' : 'Shop Now'}</span>
                        <span className="sm:hidden">{isRTL ? 'تسوق' : 'Shop'}</span>
                      </NeumorphicButton>
                      
                      <NeumorphicButton
                        variant="primary"
                        size="sm"
                        className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-gray-800"
                        onClick={() => handleViewProducts(currentSlideData)}
                      >
                        <span className="hidden sm:inline">{isRTL ? 'عرض المنتجات' : 'View Products'}</span>
                        <span className="sm:hidden">{isRTL ? 'عرض' : 'View'}</span>
                      </NeumorphicButton>
                    </>
                  )}
                </div>
              </div>

              {/* Right Image */}
              <div className="flex-1 flex justify-center items-center">
                <div className="relative">
                  <NeumorphicCard className="p-2 sm:p-3 bg-white/20 backdrop-blur-sm" hover={false}>
                    <img
                      src={currentSlideData.image}
                      alt={isRTL ? currentSlideData.titleAr : currentSlideData.title}
                      className="w-24 h-24 sm:w-32 sm:h-32 md:w-48 md:h-48 lg:w-56 lg:h-56 object-cover rounded-xl sm:rounded-2xl"
                    />
                  </NeumorphicCard>
                  
                  {/* Floating Elements */}
                  <div className="absolute -bottom-1 -left-1 sm:-bottom-2 sm:-left-2 w-3 h-3 sm:w-4 sm:h-4 bg-green-400 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Arrows */}
        <NeumorphicButton
          onClick={prevSlide}
          variant="secondary"
          size="sm"
          className={`absolute top-1/2 transform -translate-y-1/2 z-20 bg-white/80 hover:bg-white ${
            isRTL ? 'right-2 sm:right-4' : 'left-2 sm:left-4'
          }`}
        >
          {/* In RTL, previous should show right arrow */}
          {isRTL ? (
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          ) : (
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          )}
        </NeumorphicButton>

        <NeumorphicButton
          onClick={nextSlide}
          variant="secondary"
          size="sm"
          className={`absolute top-1/2 transform -translate-y-1/2 z-20 bg-white/80 hover:bg-white ${
            isRTL ? 'left-2 sm:left-4' : 'right-2 sm:right-4'
          }`}
        >
          {/* In RTL, next should show left arrow */}
          {isRTL ? (
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          ) : (
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          )}
        </NeumorphicButton>

        {/* Dots Navigation */}
        <div className="absolute bottom-4 sm:bottom-6 left-1/2 transform -translate-x-1/2 z-20">
          <div className="flex space-x-2 rtl:space-x-reverse">
            {heroCards.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${
                  index === currentSlide
                    ? 'bg-white shadow-lg'
                    : 'bg-white/50 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Auto-play Toggle */}
        <NeumorphicButton
          onClick={() => setIsAutoPlaying(!isAutoPlaying)}
          variant="secondary"
          size="sm"
          className="absolute top-2 right-2 sm:top-4 sm:right-4 z-20 bg-white/80 hover:bg-white"
        >
          <span className="text-sm sm:text-base">
            {isAutoPlaying ? '⏸️' : '▶️'}
          </span>
        </NeumorphicButton>
      </NeumorphicCard>
    </section>
  );
};

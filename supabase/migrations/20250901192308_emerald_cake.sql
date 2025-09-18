/*
  # Seed sample products for testing

  1. Sample Data
    - Creates 12 diverse products across different categories
    - Includes both Arabic and English names/descriptions
    - Realistic pricing in Saudi Riyals
    - Stock quantities and ratings
    - High-quality product images from Pexels

  2. Categories Covered
    - Electronics (smartphones, laptops, accessories)
    - Clothing (shirts, dresses, shoes)
    - Books (Arabic and English titles)
    - Home & Garden (furniture, decor, appliances)

  3. Features
    - Bilingual product information
    - Varied stock levels for testing
    - Different price ranges
    - Realistic ratings and review counts
*/

-- Insert sample products for testing
INSERT INTO products (
  name_ar, name_en, description_ar, description_en, 
  price, image, category, rating, reviews, in_stock, stock_quantity
) VALUES 
-- Electronics
(
  'هاتف ذكي متطور', 
  'Advanced Smartphone',
  'هاتف ذكي بمواصفات عالية وكاميرا متطورة وبطارية طويلة المدى',
  'High-spec smartphone with advanced camera and long-lasting battery',
  2999.00,
  'https://images.pexels.com/photos/607812/pexels-photo-607812.jpeg?auto=compress&cs=tinysrgb&w=500',
  'electronics',
  4.5,
  128,
  true,
  25
),
(
  'لابتوب قوي للألعاب', 
  'Gaming Laptop Pro',
  'لابتوب عالي الأداء مخصص للألعاب والتصميم مع كرت رسومات متقدم',
  'High-performance laptop designed for gaming and design with advanced graphics card',
  8999.00,
  'https://images.pexels.com/photos/18105/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=500',
  'electronics',
  4.7,
  89,
  true,
  12
),
(
  'سماعات لاسلكية', 
  'Wireless Headphones',
  'سماعات لاسلكية عالية الجودة مع إلغاء الضوضاء وبطارية تدوم 30 ساعة',
  'High-quality wireless headphones with noise cancellation and 30-hour battery',
  899.00,
  'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=500',
  'electronics',
  4.3,
  156,
  true,
  45
),

-- Clothing
(
  'قميص قطني أنيق', 
  'Elegant Cotton Shirt',
  'قميص قطني عالي الجودة بتصميم عصري ومريح للاستخدام اليومي',
  'High-quality cotton shirt with modern design, comfortable for daily wear',
  299.00,
  'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=500',
  'clothing',
  4.2,
  67,
  true,
  120
),
(
  'فستان صيفي أنيق', 
  'Elegant Summer Dress',
  'فستان صيفي خفيف وأنيق مناسب للمناسبات الخاصة والاستخدام اليومي',
  'Light and elegant summer dress suitable for special occasions and daily wear',
  599.00,
  'https://images.pexels.com/photos/985635/pexels-photo-985635.jpeg?auto=compress&cs=tinysrgb&w=500',
  'clothing',
  4.6,
  43,
  true,
  35
),
(
  'حذاء رياضي مريح', 
  'Comfortable Sports Shoes',
  'حذاء رياضي عالي الجودة مريح للمشي والجري مع تقنية امتصاص الصدمات',
  'High-quality sports shoes comfortable for walking and running with shock absorption technology',
  799.00,
  'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=500',
  'clothing',
  4.4,
  92,
  true,
  67
),

-- Books
(
  'كتاب الطبخ العربي', 
  'Arabic Cooking Book',
  'كتاب شامل للطبخ العربي التقليدي مع وصفات مفصلة وصور توضيحية',
  'Comprehensive book on traditional Arabic cooking with detailed recipes and illustrations',
  149.00,
  'https://images.pexels.com/photos/1370295/pexels-photo-1370295.jpeg?auto=compress&cs=tinysrgb&w=500',
  'books',
  4.8,
  234,
  true,
  78
),
(
  'رواية الخيال العلمي', 
  'Science Fiction Novel',
  'رواية خيال علمي مشوقة تأخذك في رحلة عبر المجرات والعوالم المختلفة',
  'Exciting science fiction novel that takes you on a journey across galaxies and different worlds',
  89.00,
  'https://images.pexels.com/photos/1029141/pexels-photo-1029141.jpeg?auto=compress&cs=tinysrgb&w=500',
  'books',
  4.1,
  167,
  true,
  156
),

-- Home & Garden
(
  'مصباح ذكي LED', 
  'Smart LED Lamp',
  'مصباح LED ذكي قابل للتحكم عبر التطبيق مع إضاءة قابلة للتعديل وألوان متعددة',
  'Smart LED lamp controllable via app with adjustable brightness and multiple colors',
  599.00,
  'https://images.pexels.com/photos/1112598/pexels-photo-1112598.jpeg?auto=compress&cs=tinysrgb&w=500',
  'home',
  4.3,
  78,
  true,
  34
),
(
  'كرسي مكتب مريح', 
  'Comfortable Office Chair',
  'كرسي مكتب مريح مع دعم للظهر وارتفاع قابل للتعديل ومواد عالية الجودة',
  'Comfortable office chair with back support, adjustable height, and high-quality materials',
  1299.00,
  'https://images.pexels.com/photos/586415/pexels-photo-586415.jpeg?auto=compress&cs=tinysrgb&w=500',
  'home',
  4.5,
  45,
  true,
  18
),
(
  'طقم أواني طبخ', 
  'Cooking Utensils Set',
  'طقم أواني طبخ كامل من الستانلس ستيل عالي الجودة مع مقابض مقاومة للحرارة',
  'Complete cooking utensils set made of high-quality stainless steel with heat-resistant handles',
  449.00,
  'https://images.pexels.com/photos/4226796/pexels-photo-4226796.jpeg?auto=compress&cs=tinysrgb&w=500',
  'home',
  4.6,
  123,
  true,
  56
),
(
  'نبتة زينة داخلية', 
  'Indoor Decorative Plant',
  'نبتة زينة داخلية جميلة وسهلة العناية تضفي لمسة طبيعية على منزلك',
  'Beautiful and easy-care indoor decorative plant that adds a natural touch to your home',
  199.00,
  'https://images.pexels.com/photos/1084199/pexels-photo-1084199.jpeg?auto=compress&cs=tinysrgb&w=500',
  'home',
  4.2,
  89,
  true,
  67
)

ON CONFLICT (id) DO NOTHING;
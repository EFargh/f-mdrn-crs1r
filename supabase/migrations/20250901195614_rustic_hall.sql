/*
  # Add Sample Products

  This migration adds sample products to test the product loading functionality.

  ## Products Added
  - Electronics: Smartphone, Laptop, Headphones
  - Clothing: T-shirt, Jeans, Jacket
  - Books: Programming book, Novel, Cookbook
  - Home: Smart lamp, Coffee maker, Plant pot
*/

-- Only insert if products table is empty
INSERT INTO products (
  name_ar, name_en, description_ar, description_en, 
  price, image, category, rating, reviews, in_stock, stock_quantity
) 
SELECT * FROM (VALUES
  -- Electronics
  ('هاتف ذكي متطور', 'Advanced Smartphone', 'هاتف ذكي بأحدث التقنيات وكاميرا عالية الجودة', 'Latest smartphone with advanced features and high-quality camera', 2999.00, 'https://images.pexels.com/photos/607812/pexels-photo-607812.jpeg?auto=compress&cs=tinysrgb&w=500', 'electronics', 4.5, 128, true, 25),
  
  ('لابتوب قوي للألعاب', 'Gaming Laptop Pro', 'لابتوب عالي الأداء مخصص للألعاب والتصميم', 'High-performance laptop designed for gaming and design work', 8999.00, 'https://images.pexels.com/photos/18105/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=500', 'electronics', 4.7, 89, true, 12),
  
  ('سماعات لاسلكية', 'Wireless Headphones', 'سماعات عالية الجودة مع تقنية إلغاء الضوضاء', 'Premium wireless headphones with noise cancellation', 599.00, 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=500', 'electronics', 4.3, 234, true, 45),
  
  -- Clothing
  ('قميص قطني أنيق', 'Elegant Cotton Shirt', 'قميص قطني عالي الجودة مناسب للمناسبات الرسمية', 'High-quality cotton shirt perfect for formal occasions', 299.00, 'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=500', 'clothing', 4.2, 156, true, 78),
  
  ('بنطال جينز كلاسيكي', 'Classic Denim Jeans', 'بنطال جينز مريح وأنيق للاستخدام اليومي', 'Comfortable and stylish denim jeans for everyday wear', 449.00, 'https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg?auto=compress&cs=tinysrgb&w=500', 'clothing', 4.4, 203, true, 34),
  
  ('جاكيت شتوي دافئ', 'Warm Winter Jacket', 'جاكيت شتوي عالي الجودة يوفر الدفء والراحة', 'High-quality winter jacket providing warmth and comfort', 899.00, 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=500', 'clothing', 4.6, 167, true, 19),
  
  -- Books
  ('دليل البرمجة الشامل', 'Complete Programming Guide', 'كتاب شامل لتعلم البرمجة من الصفر إلى الاحتراف', 'Comprehensive book for learning programming from beginner to expert', 199.00, 'https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg?auto=compress&cs=tinysrgb&w=500', 'books', 4.8, 312, true, 67),
  
  ('رواية الخيال العلمي', 'Science Fiction Novel', 'رواية مشوقة تأخذك في رحلة عبر المستقبل', 'Thrilling novel that takes you on a journey through the future', 89.00, 'https://images.pexels.com/photos/1029141/pexels-photo-1029141.jpeg?auto=compress&cs=tinysrgb&w=500', 'books', 4.1, 89, true, 123),
  
  ('كتاب الطبخ العربي', 'Arabic Cookbook', 'مجموعة من أشهى الوصفات العربية التقليدية', 'Collection of the most delicious traditional Arabic recipes', 149.00, 'https://images.pexels.com/photos/1109197/pexels-photo-1109197.jpeg?auto=compress&cs=tinysrgb&w=500', 'books', 4.5, 178, true, 56),
  
  -- Home
  ('مصباح ذكي LED', 'Smart LED Lamp', 'مصباح LED ذكي قابل للتحكم عبر الهاتف', 'Smart LED lamp controllable via smartphone app', 599.00, 'https://images.pexels.com/photos/1112598/pexels-photo-1112598.jpeg?auto=compress&cs=tinysrgb&w=500', 'home', 4.3, 145, true, 89),
  
  ('ماكينة قهوة احترافية', 'Professional Coffee Maker', 'ماكينة قهوة عالية الجودة لتحضير أفضل أنواع القهوة', 'High-quality coffee maker for brewing the finest coffee', 1299.00, 'https://images.pexels.com/photos/324028/pexels-photo-324028.jpeg?auto=compress&cs=tinysrgb&w=500', 'home', 4.7, 267, true, 23),
  
  ('أصيص نباتات أنيق', 'Elegant Plant Pot', 'أصيص أنيق لزراعة النباتات المنزلية', 'Elegant pot for growing indoor plants', 129.00, 'https://images.pexels.com/photos/1084199/pexels-photo-1084199.jpeg?auto=compress&cs=tinysrgb&w=500', 'home', 4.0, 92, true, 156)
) AS new_products
WHERE NOT EXISTS (SELECT 1 FROM products LIMIT 1);
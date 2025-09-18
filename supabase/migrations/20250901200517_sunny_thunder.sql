/*
  # Fix RLS timeout by creating permissive policies

  This migration fixes the query timeout issue by:
  1. Dropping all existing policies that might be blocking queries
  2. Creating simple, permissive policies for the products table
  3. Ensuring anonymous users can read products
  4. Adding sample data if table is empty

  Changes:
  - Remove all existing RLS policies on products table
  - Create new permissive SELECT policy for anonymous users
  - Create management policies for authenticated users
  - Insert sample products if none exist
*/

-- Drop all existing policies on products table
DROP POLICY IF EXISTS "Public can view in-stock products" ON products;
DROP POLICY IF EXISTS "Authenticated users can view all products" ON products;
DROP POLICY IF EXISTS "Authenticated users can insert products" ON products;
DROP POLICY IF EXISTS "Authenticated users can update products" ON products;
DROP POLICY IF EXISTS "Authenticated users can delete products" ON products;
DROP POLICY IF EXISTS "Anyone can view products" ON products;
DROP POLICY IF EXISTS "Users can manage products" ON products;

-- Ensure RLS is enabled
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Create the most permissive policy possible for reading products
CREATE POLICY "Allow all to read products"
  ON products
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Create policies for authenticated users to manage products
CREATE POLICY "Allow authenticated to insert products"
  ON products
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated to update products"
  ON products
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated to delete products"
  ON products
  FOR DELETE
  TO authenticated
  USING (true);

-- Insert sample products if table is empty
INSERT INTO products (name_ar, name_en, description_ar, description_en, price, image, category, rating, reviews, in_stock, stock_quantity)
SELECT 
  'هاتف ذكي متطور', 'Advanced Smartphone', 
  'هاتف ذكي بمواصفات عالية وكاميرا ممتازة', 'High-spec smartphone with excellent camera',
  599.99, 'https://images.pexels.com/photos/404280/pexels-photo-404280.jpeg', 'electronics',
  4.5, 128, true, 50
WHERE NOT EXISTS (SELECT 1 FROM products LIMIT 1)

UNION ALL

SELECT 
  'لابتوب للألعاب', 'Gaming Laptop',
  'لابتوب قوي مخصص للألعاب والتصميم', 'Powerful laptop for gaming and design',
  1299.99, 'https://images.pexels.com/photos/18105/pexels-photo.jpg', 'electronics',
  4.7, 89, true, 25
WHERE NOT EXISTS (SELECT 1 FROM products LIMIT 1)

UNION ALL

SELECT 
  'قميص قطني', 'Cotton T-Shirt',
  'قميص قطني مريح ومناسب للاستخدام اليومي', 'Comfortable cotton t-shirt for daily wear',
  29.99, 'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg', 'clothing',
  4.2, 156, true, 100
WHERE NOT EXISTS (SELECT 1 FROM products LIMIT 1)

UNION ALL

SELECT 
  'حذاء رياضي', 'Sports Shoes',
  'حذاء رياضي مريح ومناسب للجري والتمارين', 'Comfortable sports shoes for running and exercise',
  89.99, 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg', 'clothing',
  4.4, 203, true, 75
WHERE NOT EXISTS (SELECT 1 FROM products LIMIT 1)

UNION ALL

SELECT 
  'كتاب تطوير الذات', 'Self Development Book',
  'كتاب مفيد لتطوير الذات والمهارات الشخصية', 'Useful book for self-development and personal skills',
  19.99, 'https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg', 'books',
  4.6, 94, true, 200
WHERE NOT EXISTS (SELECT 1 FROM products LIMIT 1)

UNION ALL

SELECT 
  'مجموعة أدوات المطبخ', 'Kitchen Tools Set',
  'مجموعة كاملة من أدوات المطبخ عالية الجودة', 'Complete set of high-quality kitchen tools',
  79.99, 'https://images.pexels.com/photos/4226796/pexels-photo-4226796.jpeg', 'home',
  4.3, 67, true, 40
WHERE NOT EXISTS (SELECT 1 FROM products LIMIT 1);

-- Verify the setup
DO $$
BEGIN
  RAISE NOTICE '✅ RLS Policies created successfully';
  RAISE NOTICE '📊 Products in table: %', (SELECT COUNT(*) FROM products);
  RAISE NOTICE '🔒 RLS enabled: %', (
    SELECT relrowsecurity 
    FROM pg_class 
    WHERE relname = 'products'
  );
END $$;
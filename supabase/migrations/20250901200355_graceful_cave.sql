/*
  # Emergency Fix for Product Loading Issues
  
  This migration will:
  1. Temporarily disable RLS on products table
  2. Clear all existing policies
  3. Re-enable RLS with simple, working policies
  4. Add sample products if none exist
  5. Verify the setup works
*/

-- Step 1: Disable RLS temporarily to clear any problematic policies
ALTER TABLE products DISABLE ROW LEVEL SECURITY;

-- Step 2: Drop all existing policies that might be causing issues
DROP POLICY IF EXISTS "Allow anonymous to read in-stock products" ON products;
DROP POLICY IF EXISTS "Allow authenticated to read all products" ON products;
DROP POLICY IF EXISTS "Allow authenticated to delete products" ON products;
DROP POLICY IF EXISTS "Allow authenticated to insert products" ON products;
DROP POLICY IF EXISTS "Allow authenticated to update products" ON products;
DROP POLICY IF EXISTS "Admins can manage products" ON products;
DROP POLICY IF EXISTS "Public can view in-stock products" ON products;
DROP POLICY IF EXISTS "Users can view in-stock products" ON products;

-- Step 3: Re-enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Step 4: Create simple, working policies
CREATE POLICY "Public can view in-stock products" ON products
  FOR SELECT TO anon
  USING (in_stock = true);

CREATE POLICY "Authenticated users can view all products" ON products
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert products" ON products
  FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update products" ON products
  FOR UPDATE TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete products" ON products
  FOR DELETE TO authenticated
  USING (true);

-- Step 5: Add sample products if table is empty
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM products LIMIT 1) THEN
    INSERT INTO products (name_ar, name_en, description_ar, description_en, price, image, category, rating, reviews, in_stock, stock_quantity) VALUES
    ('هاتف ذكي متطور', 'Advanced Smartphone', 'هاتف ذكي بأحدث التقنيات وكاميرا عالية الجودة', 'Latest smartphone with advanced features and high-quality camera', 2999.00, 'https://images.pexels.com/photos/404280/pexels-photo-404280.jpeg', 'electronics', 4.5, 128, true, 50),
    ('لابتوب قوي للألعاب', 'Gaming Laptop Pro', 'لابتوب عالي الأداء مخصص للألعاب والمهام الثقيلة', 'High-performance laptop designed for gaming and heavy tasks', 8999.00, 'https://images.pexels.com/photos/18105/pexels-photo.jpg', 'electronics', 4.7, 89, true, 25),
    ('قميص قطني أنيق', 'Elegant Cotton Shirt', 'قميص قطني عالي الجودة مناسب للمناسبات الرسمية', 'High-quality cotton shirt perfect for formal occasions', 299.00, 'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg', 'clothing', 4.3, 156, true, 100),
    ('كتاب تطوير الذات', 'Self Development Book', 'كتاب ملهم لتطوير الذات وتحقيق الأهداف', 'Inspiring book for self-development and achieving goals', 89.00, 'https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg', 'books', 4.6, 234, true, 200),
    ('مصباح ذكي LED', 'Smart LED Lamp', 'مصباح LED ذكي قابل للتحكم عبر التطبيق', 'Smart LED lamp controllable via mobile app', 599.00, 'https://images.pexels.com/photos/1112598/pexels-photo-1112598.jpeg', 'home', 4.4, 67, true, 75),
    ('ساعة ذكية رياضية', 'Sports Smart Watch', 'ساعة ذكية مقاومة للماء مع مراقب اللياقة البدنية', 'Waterproof smart watch with fitness tracker', 1299.00, 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg', 'electronics', 4.2, 198, true, 40);
    
    RAISE NOTICE 'Sample products added successfully!';
  ELSE
    RAISE NOTICE 'Products table already contains data.';
  END IF;
END $$;

-- Step 6: Verify the setup
DO $$
DECLARE
  product_count INTEGER;
  rls_enabled BOOLEAN;
  policy_count INTEGER;
BEGIN
  -- Check if RLS is enabled
  SELECT relrowsecurity INTO rls_enabled 
  FROM pg_class 
  WHERE relname = 'products';
  
  -- Count products
  SELECT COUNT(*) INTO product_count FROM products;
  
  -- Count policies
  SELECT COUNT(*) INTO policy_count 
  FROM pg_policies 
  WHERE tablename = 'products';
  
  RAISE NOTICE '=== PRODUCTS TABLE VERIFICATION ===';
  RAISE NOTICE 'RLS Enabled: %', rls_enabled;
  RAISE NOTICE 'Product Count: %', product_count;
  RAISE NOTICE 'Policy Count: %', policy_count;
  RAISE NOTICE '=== VERIFICATION COMPLETE ===';
END $$;
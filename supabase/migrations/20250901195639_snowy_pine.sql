/*
  # Verify Database Setup

  This migration verifies that everything is set up correctly.

  ## Checks
  1. Verify RLS is enabled on products table
  2. Check that products exist
  3. Verify policies are in place
*/

-- Verify RLS is enabled
DO $$
BEGIN
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE relname = 'products') THEN
    RAISE EXCEPTION 'RLS is not enabled on products table';
  END IF;
  RAISE NOTICE 'RLS is properly enabled on products table';
END $$;

-- Check product count
DO $$
DECLARE
  product_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO product_count FROM products;
  RAISE NOTICE 'Products table contains % products', product_count;
  
  IF product_count = 0 THEN
    RAISE WARNING 'Products table is empty - sample products may not have been inserted';
  END IF;
END $$;

-- Verify policies exist
DO $$
DECLARE
  policy_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO policy_count 
  FROM pg_policies 
  WHERE tablename = 'products';
  
  RAISE NOTICE 'Products table has % RLS policies', policy_count;
  
  IF policy_count = 0 THEN
    RAISE WARNING 'No RLS policies found for products table';
  END IF;
END $$;
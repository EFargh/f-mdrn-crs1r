/*
  # Fix RLS policies for products table

  1. Security Changes
    - Drop existing restrictive policies on products table
    - Add policy for anonymous users to read in-stock products
    - Add policy for authenticated users to read all products
    - Add policy for admin users to manage products
    - Ensure RLS is enabled on products table

  2. Notes
    - Anonymous users can only see products that are in stock
    - Authenticated users can see all products (including out of stock)
    - Only admin users can create, update, or delete products
    - This enables the storefront to work for all visitors
*/

-- First, drop any existing policies on the products table
DROP POLICY IF EXISTS "Anyone can read products" ON products;
DROP POLICY IF EXISTS "Admins can manage products" ON products;
DROP POLICY IF EXISTS "Authenticated users can insert products" ON products;
DROP POLICY IF EXISTS "Public can view in-stock products" ON products;

-- Ensure RLS is enabled on the products table
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Policy 1: Allow anonymous (public) users to read products that are in stock
CREATE POLICY "Anonymous users can read in-stock products"
  ON products
  FOR SELECT
  TO anon
  USING (in_stock = true);

-- Policy 2: Allow authenticated users to read all products
CREATE POLICY "Authenticated users can read all products"
  ON products
  FOR SELECT
  TO authenticated
  USING (true);

-- Policy 3: Allow admin users to insert new products
CREATE POLICY "Admin users can insert products"
  ON products
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Policy 4: Allow admin users to update products
CREATE POLICY "Admin users can update products"
  ON products
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Policy 5: Allow admin users to delete products
CREATE POLICY "Admin users can delete products"
  ON products
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Verify that RLS is properly configured
-- This query should return 'true' for RLS enabled
-- SELECT schemaname, tablename, rowsecurity 
-- FROM pg_tables 
-- WHERE tablename = 'products' AND schemaname = 'public';
/*
  # Fix RLS policies for products table

  1. Security Changes
    - Drop existing conflicting policies
    - Create proper access levels for different user types
    - Allow anonymous users to read in-stock products
    - Allow authenticated users to read all products
    - Allow admin users to manage products

  2. Access Levels
    - Anonymous: Can read products where in_stock = true
    - Authenticated: Can read all products
    - Admin: Can create, update, and delete products
*/

-- Drop existing policies that might be too restrictive
DROP POLICY IF EXISTS "Anonymous users can read in-stock products" ON products;
DROP POLICY IF EXISTS "Authenticated users can read all products" ON products;
DROP POLICY IF EXISTS "Admin users can insert products" ON products;
DROP POLICY IF EXISTS "Admin users can update products" ON products;
DROP POLICY IF EXISTS "Admin users can delete products" ON products;
DROP POLICY IF EXISTS "Select products for anon and authenticated" ON products;

-- Create new comprehensive policies

-- Allow anonymous users to read products that are in stock
CREATE POLICY "Anonymous users can read in-stock products"
  ON products
  FOR SELECT
  TO anon
  USING (in_stock = true);

-- Allow authenticated users to read all products
CREATE POLICY "Authenticated users can read all products"
  ON products
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow admin users to insert new products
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

-- Allow admin users to update products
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

-- Allow admin users to delete products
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

-- Ensure RLS is enabled on the products table
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
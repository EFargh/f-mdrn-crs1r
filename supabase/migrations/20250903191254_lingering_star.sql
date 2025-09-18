/*
  # Create categories table for dynamic category management

  1. New Tables
    - `categories`
      - `id` (uuid, primary key)
      - `name_ar` (text, Arabic name)
      - `name_en` (text, English name)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `categories` table
    - Add policy for public read access
    - Add policy for admin write access

  3. Sample Data
    - Insert default categories with Arabic and English names
*/

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar text NOT NULL,
  name_en text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Allow public read access to categories
CREATE POLICY "Anyone can read categories"
  ON categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Allow admins to manage categories
CREATE POLICY "Admins can manage categories"
  ON categories
  FOR ALL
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

-- Insert default categories
INSERT INTO categories (name_ar, name_en) VALUES
  ('الإلكترونيات', 'Electronics'),
  ('الملابس', 'Clothing'),
  ('الكتب', 'Books'),
  ('المنزل والحديقة', 'Home & Garden')
ON CONFLICT DO NOTHING;
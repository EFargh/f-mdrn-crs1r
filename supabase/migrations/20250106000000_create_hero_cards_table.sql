/*
  # Create hero_cards table for dynamic hero section management

  1. New Tables
    - `hero_cards`
      - `id` (uuid, primary key)
      - `title_ar` (text, Arabic title)
      - `title_en` (text, English title)
      - `subtitle_ar` (text, Arabic subtitle)
      - `subtitle_en` (text, English subtitle)
      - `description_ar` (text, Arabic description)
      - `description_en` (text, English description)
      - `offer_ar` (text, Arabic offer text)
      - `offer_en` (text, English offer text)
      - `discount_ar` (text, Arabic discount text)
      - `discount_en` (text, English discount text)
      - `image` (text, image URL)
      - `background_color` (text, gradient background)
      - `text_color` (text, text color class)
      - `accent_color` (text, accent color class)
      - `hours_ar` (text, Arabic hours)
      - `hours_en` (text, English hours)
      - `rating` (numeric, rating value)
      - `reviews` (integer, review count)
      - `location_ar` (text, Arabic location)
      - `location_en` (text, English location)
      - `is_active` (boolean, whether card is active)
      - `sort_order` (integer, display order)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `hero_cards` table
    - Add policy for public read access (active cards only)
    - Add policy for admin write access

  3. Sample Data
    - Insert default hero cards with Arabic and English content
*/

CREATE TABLE IF NOT EXISTS hero_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title_ar text NOT NULL,
  title_en text NOT NULL,
  subtitle_ar text NOT NULL,
  subtitle_en text NOT NULL,
  description_ar text NOT NULL,
  description_en text NOT NULL,
  offer_ar text NOT NULL,
  offer_en text NOT NULL,
  discount_ar text NOT NULL,
  discount_en text NOT NULL,
  image text NOT NULL,
  background_color text NOT NULL DEFAULT 'from-orange-400 to-yellow-500',
  text_color text NOT NULL DEFAULT 'text-white',
  accent_color text NOT NULL DEFAULT 'bg-orange-600',
  hours_ar text,
  hours_en text,
  rating numeric(3,1),
  reviews integer,
  location_ar text,
  location_en text,
  is_active boolean DEFAULT true,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE hero_cards ENABLE ROW LEVEL SECURITY;

-- Allow public read access to active hero cards
CREATE POLICY "Anyone can read active hero cards"
  ON hero_cards
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Allow admins to manage hero cards
CREATE POLICY "Admins can manage hero cards"
  ON hero_cards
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

-- Insert default hero cards
INSERT INTO hero_cards (
  title_ar, title_en, subtitle_ar, subtitle_en, 
  description_ar, description_en, offer_ar, offer_en,
  discount_ar, discount_en, image, background_color,
  text_color, accent_color, hours_ar, hours_en,
  rating, reviews, location_ar, location_en, sort_order
) VALUES
(
  'متجر الفواكه الطازجة', 'Fresh Fruit Shop',
  'مفتوح كل يوم', 'Open Everyday',
  'فواكه طازجة تُسلم إلى باب منزلك بجودة عالية وأسعار مذهلة', 'Fresh fruits delivered to your doorstep with premium quality and amazing prices',
  'عرض خاص', 'Special Offer',
  'خصم يصل إلى 50%', 'Up to 50% OFF',
  'https://images.pexels.com/photos/143133/pexels-photo-143133.jpeg?auto=compress&cs=tinysrgb&w=500',
  'from-orange-400 to-yellow-500', 'text-white', 'bg-orange-600',
  '8:00 ص - 7:30 م', '8:00am - 7:30pm',
  4.8, 234, 'المتجر الرئيسي', 'Downtown Store', 1
),
(
  'مركز الإلكترونيات', 'Electronics Hub',
  'أحدث التقنيات', 'Latest Technology',
  'اكتشف أحدث الأجهزة والإلكترونيات بأحدث التقنيات', 'Discover the latest gadgets and electronics with cutting-edge technology',
  'تخفيضات التقنية', 'Tech Sale',
  'خصم يصل إلى 30%', 'Up to 30% OFF',
  'https://images.pexels.com/photos/607812/pexels-photo-607812.jpeg?auto=compress&cs=tinysrgb&w=500',
  'from-blue-500 to-purple-600', 'text-white', 'bg-blue-600',
  NULL, NULL, 4.7, 189, NULL, NULL, 2
),
(
  'متجر الأزياء', 'Fashion Store',
  'مجموعة عصرية', 'Trendy Collection',
  'ابق أنيقاً مع مجموعتنا الأحدث من الأزياء لكل المناسبات', 'Stay stylish with our latest fashion collection for every occasion',
  'أسبوع الموضة', 'Fashion Week',
  'خصم يصل إلى 40%', 'Up to 40% OFF',
  'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=500',
  'from-pink-400 to-rose-500', 'text-white', 'bg-pink-600',
  NULL, NULL, 4.6, 156, NULL, NULL, 3
)
ON CONFLICT (id) DO NOTHING;

/*
  # Add product association to hero cards
  
  This migration adds the ability to associate products with hero cards
  for special offers and discounts.
  
  Changes:
  1. Add product_id column to hero_cards table
  2. Add foreign key constraint to products table
  3. Add discount_percentage and original_price columns for special offers
  4. Update existing data to maintain compatibility
*/

-- Add product association columns to hero_cards table
ALTER TABLE hero_cards 
ADD COLUMN product_id uuid REFERENCES products(id) ON DELETE SET NULL,
ADD COLUMN discount_percentage numeric(5,2) DEFAULT 0,
ADD COLUMN original_price numeric(10,2) DEFAULT 0,
ADD COLUMN special_price numeric(10,2) DEFAULT 0,
ADD COLUMN show_add_to_cart boolean DEFAULT false,
ADD COLUMN cta_type text DEFAULT 'general' CHECK (cta_type IN ('general', 'product', 'category'));

-- Add index for better query performance
CREATE INDEX idx_hero_cards_product_id ON hero_cards(product_id);

-- Add comments for documentation
COMMENT ON COLUMN hero_cards.product_id IS 'Optional product to feature in this hero card';
COMMENT ON COLUMN hero_cards.discount_percentage IS 'Discount percentage for the featured product (0-100)';
COMMENT ON COLUMN hero_cards.original_price IS 'Original price of the product before discount';
COMMENT ON COLUMN hero_cards.special_price IS 'Special discounted price for this offer';
COMMENT ON COLUMN hero_cards.show_add_to_cart IS 'Whether to show Add to Cart button instead of generic CTAs';
COMMENT ON COLUMN hero_cards.cta_type IS 'Type of call-to-action: general, product, or category';

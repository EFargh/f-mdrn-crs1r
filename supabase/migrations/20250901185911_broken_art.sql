/*
  # Add decrement_stock function

  1. New Functions
    - `decrement_stock(product_id, quantity)` - Safely decrements product stock quantity
    
  2. Security
    - Function uses SECURITY DEFINER to run with elevated privileges
    - Includes stock validation to prevent negative quantities
    - Returns boolean indicating success/failure
*/

-- Create function to safely decrement product stock
CREATE OR REPLACE FUNCTION decrement_stock(product_id uuid, quantity integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update stock quantity, but only if there's enough stock
  UPDATE products 
  SET 
    stock_quantity = stock_quantity - quantity,
    in_stock = CASE 
      WHEN stock_quantity - quantity > 0 THEN true 
      ELSE false 
    END,
    updated_at = now()
  WHERE 
    id = product_id 
    AND stock_quantity >= quantity;
  
  -- Return true if a row was updated (stock was sufficient)
  RETURN FOUND;
END;
$$;
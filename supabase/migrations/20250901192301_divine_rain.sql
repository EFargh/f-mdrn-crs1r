/*
  # Add decrement stock function

  1. New Functions
    - `decrement_stock(product_id, quantity)` - Safely decrements product stock
      - Validates stock availability before decrementing
      - Updates both stock_quantity and in_stock status
      - Returns boolean indicating success/failure
      - Atomic operation to prevent race conditions

  2. Security
    - Function is accessible to authenticated users only
    - Validates input parameters
    - Prevents negative stock quantities

  3. Business Logic
    - Automatically sets in_stock to false when quantity reaches 0
    - Prevents overselling by checking available stock first
*/

-- Create function to safely decrement product stock
CREATE OR REPLACE FUNCTION decrement_stock(
  product_id uuid,
  quantity integer
) RETURNS boolean AS $$
DECLARE
  current_stock integer;
BEGIN
  -- Validate inputs
  IF product_id IS NULL OR quantity IS NULL OR quantity <= 0 THEN
    RETURN false;
  END IF;

  -- Get current stock with row lock to prevent race conditions
  SELECT stock_quantity INTO current_stock
  FROM products
  WHERE id = product_id
  FOR UPDATE;

  -- Check if product exists and has sufficient stock
  IF current_stock IS NULL OR current_stock < quantity THEN
    RETURN false;
  END IF;

  -- Update stock quantity and in_stock status
  UPDATE products
  SET 
    stock_quantity = stock_quantity - quantity,
    in_stock = CASE 
      WHEN stock_quantity - quantity <= 0 THEN false 
      ELSE true 
    END,
    updated_at = now()
  WHERE id = product_id;

  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION decrement_stock(uuid, integer) TO authenticated;
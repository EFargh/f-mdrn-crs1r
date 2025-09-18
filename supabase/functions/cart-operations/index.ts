import { createClient } from "npm:@supabase/supabase-js@2.56.1";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

interface CartRequest {
  user_id: string;
  product_id: string;
  quantity: number;
}

Deno.serve(async (req: Request) => {
  try {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      });
    }

    // Extract user from Authorization header for all operations
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Authorization required" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    
    // Verify user authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const url = new URL(req.url);
    const path = url.pathname;

    // Route handling
    if (path.includes("/cart-operations/add")) {
      return await handleAddToCart(req, user.id);
    } else if (path.includes("/cart-operations/update")) {
      return await handleUpdateCart(req, user.id);
    } else if (path.includes("/cart-operations/remove")) {
      return await handleRemoveFromCart(req, user.id);
    } else if (path.includes("/cart-operations/get")) {
      return await handleGetCart(req, user.id);
    } else {
      return new Response(
        JSON.stringify({ error: "Route not found" }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }
  } catch (error) {
    console.error("Unexpected error in cart-operations function:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

async function handleAddToCart(req: Request, userId: string): Promise<Response> {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const { product_id, quantity }: Omit<CartRequest, 'user_id'> = await req.json();

  // Validate input
  if (!product_id || !quantity || quantity <= 0) {
    return new Response(
      JSON.stringify({ error: "Invalid request data" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Check product stock
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("stock_quantity, in_stock")
    .eq("id", product_id)
    .single();

  if (productError || !product) {
    return new Response(
      JSON.stringify({ error: "Product not found" }),
      {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  if (!product.in_stock || product.stock_quantity < quantity) {
    return new Response(
      JSON.stringify({ 
        error: `Insufficient stock. Available: ${product.stock_quantity}, Requested: ${quantity}` 
      }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Check if item already exists in cart
  const { data: existingItem, error: existingError } = await supabase
    .from("cart_items")
    .select("quantity")
    .eq("user_id", userId)
    .eq("product_id", product_id)
    .single();

  if (existingError && existingError.code !== "PGRST116") { // PGRST116 = no rows found
    console.error("Error checking existing cart item:", existingError);
    return new Response(
      JSON.stringify({ error: "Database error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  if (existingItem) {
    // Update existing item
    const newQuantity = existingItem.quantity + quantity;
    
    if (newQuantity > product.stock_quantity) {
      return new Response(
        JSON.stringify({ 
          error: `Cannot add ${quantity} more. Total would be ${newQuantity}, but only ${product.stock_quantity} available.` 
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { error: updateError } = await supabase
      .from("cart_items")
      .update({ 
        quantity: newQuantity,
        updated_at: new Date().toISOString()
      })
      .eq("user_id", user_id)
      .eq("product_id", product_id);

    if (updateError) {
      console.error("Error updating cart item:", updateError);
      return new Response(
        JSON.stringify({ error: "Failed to update cart" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }
  } else {
    // Insert new item
    const { error: insertError } = await supabase
      .from("cart_items")
      .insert({
        user_id: userId,
        product_id: product_id,
        quantity: quantity,
      });

    if (insertError) {
      console.error("Error inserting cart item:", insertError);
      return new Response(
        JSON.stringify({ error: "Failed to add to cart" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }
  }

  return new Response(
    JSON.stringify({ success: true, message: "Item added to cart" }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function handleUpdateCart(req: Request, userId: string): Promise<Response> {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const { product_id, quantity }: Omit<CartRequest, 'user_id'> = await req.json();

  // Validate input
  if (!product_id || quantity < 0) {
    return new Response(
      JSON.stringify({ error: "Invalid request data" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // If quantity is 0, remove the item
  if (quantity === 0) {
    const { error: deleteError } = await supabase
      .from("cart_items")
      .delete()
      .eq("user_id", userId)
      .eq("product_id", product_id);

    if (deleteError) {
      console.error("Error removing cart item:", deleteError);
      return new Response(
        JSON.stringify({ error: "Failed to remove item" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({ success: true, message: "Item removed from cart" }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Check product stock
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("stock_quantity, in_stock")
    .eq("id", product_id)
    .single();

  if (productError || !product) {
    return new Response(
      JSON.stringify({ error: "Product not found" }),
      {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  if (!product.in_stock || product.stock_quantity < quantity) {
    return new Response(
      JSON.stringify({ 
        error: `Insufficient stock. Available: ${product.stock_quantity}, Requested: ${quantity}` 
      }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Update cart item
  const { error: updateError } = await supabase
    .from("cart_items")
    .update({ 
      quantity: quantity,
      updated_at: new Date().toISOString()
    })
    .eq("user_id", userId)
    .eq("product_id", product_id);

  if (updateError) {
    console.error("Error updating cart item:", updateError);
    return new Response(
      JSON.stringify({ error: "Failed to update cart" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  return new Response(
    JSON.stringify({ success: true, message: "Cart updated successfully" }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function handleRemoveFromCart(req: Request, userId: string): Promise<Response> {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const { product_id }: Omit<CartRequest, 'user_id' | 'quantity'> = await req.json();

  // Validate input
  if (!product_id) {
    return new Response(
      JSON.stringify({ error: "Invalid request data" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Remove cart item
  const { error: deleteError } = await supabase
    .from("cart_items")
    .delete()
    .eq("user_id", userId)
    .eq("product_id", product_id);

  if (deleteError) {
    console.error("Error removing cart item:", deleteError);
    return new Response(
      JSON.stringify({ error: "Failed to remove item" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  return new Response(
    JSON.stringify({ success: true, message: "Item removed from cart" }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function handleGetCart(req: Request, userId: string): Promise<Response> {
  if (req.method !== "GET") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Get cart items with product details
  const { data: cartItems, error: cartError } = await supabase
    .from("cart_items")
    .select(`
      *,
      products (
        id,
        name_ar,
        name_en,
        description_ar,
        description_en,
        price,
        image,
        category,
        rating,
        reviews,
        in_stock,
        stock_quantity
      )
    `)
    .eq("user_id", userId);

  if (cartError) {
    console.error("Error fetching cart:", cartError);
    return new Response(
      JSON.stringify({ error: "Failed to fetch cart" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      cart: cartItems || [] 
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}
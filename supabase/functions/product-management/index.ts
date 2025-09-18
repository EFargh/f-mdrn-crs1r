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

interface ProductRequest {
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  price: number;
  image: string;
  category: string;
  rating?: number;
  reviews?: number;
  in_stock?: boolean;
  stock_quantity: number;
}

Deno.serve(async (req: Request) => {
  try {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      });
    }

    const url = new URL(req.url);
    const path = url.pathname;

    // Extract admin user ID from Authorization header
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
    
    // Verify user is admin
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

    // Check if user is admin
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single();

    if (profileError || !profile || !profile.is_admin) {
      return new Response(
        JSON.stringify({ error: "Admin access required" }),
        {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Route handling
    if (path.includes("/product-management/create")) {
      return await handleCreateProduct(req);
    } else if (path.includes("/product-management/update")) {
      return await handleUpdateProduct(req);
    } else if (path.includes("/product-management/delete")) {
      return await handleDeleteProduct(req);
    } else if (path.includes("/product-management/bulk-update")) {
      return await handleBulkUpdateProducts(req);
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
    console.error("Unexpected error in product-management function:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

async function handleCreateProduct(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const productData: ProductRequest = await req.json();

  // Validate required fields
  const requiredFields = ['name_ar', 'name_en', 'description_ar', 'description_en', 'price', 'image', 'category', 'stock_quantity'];
  for (const field of requiredFields) {
    if (!productData[field as keyof ProductRequest]) {
      return new Response(
        JSON.stringify({ error: `Missing required field: ${field}` }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }
  }

  // Validate price and stock
  if (productData.price <= 0) {
    return new Response(
      JSON.stringify({ error: "Price must be greater than 0" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  if (productData.stock_quantity < 0) {
    return new Response(
      JSON.stringify({ error: "Stock quantity cannot be negative" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Create product
  const { data: product, error: createError } = await supabase
    .from("products")
    .insert({
      ...productData,
      rating: productData.rating || 4.5,
      reviews: productData.reviews || 0,
      in_stock: productData.stock_quantity > 0,
    })
    .select()
    .single();

  if (createError) {
    console.error("Error creating product:", createError);
    return new Response(
      JSON.stringify({ error: "Failed to create product" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      product: product,
      message: "Product created successfully" 
    }),
    {
      status: 201,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function handleUpdateProduct(req: Request): Promise<Response> {
  if (req.method !== "PUT") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const { id, ...productData }: ProductRequest & { id: string } = await req.json();

  if (!id) {
    return new Response(
      JSON.stringify({ error: "Product ID required" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Update product
  const { data: product, error: updateError } = await supabase
    .from("products")
    .update({
      ...productData,
      in_stock: productData.stock_quantity > 0,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (updateError) {
    console.error("Error updating product:", updateError);
    return new Response(
      JSON.stringify({ error: "Failed to update product" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      product: product,
      message: "Product updated successfully" 
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function handleDeleteProduct(req: Request): Promise<Response> {
  if (req.method !== "DELETE") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const { id }: { id: string } = await req.json();

  if (!id) {
    return new Response(
      JSON.stringify({ error: "Product ID required" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Check if product exists in any orders
  const { data: orderItems, error: orderCheckError } = await supabase
    .from("orders")
    .select("items")
    .contains("items", [{ product_id: id }]);

  if (orderCheckError) {
    console.error("Error checking product in orders:", orderCheckError);
    return new Response(
      JSON.stringify({ error: "Database error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  if (orderItems && orderItems.length > 0) {
    return new Response(
      JSON.stringify({ error: "Cannot delete product that exists in orders. Consider marking as out of stock instead." }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Delete product
  const { error: deleteError } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (deleteError) {
    console.error("Error deleting product:", deleteError);
    return new Response(
      JSON.stringify({ error: "Failed to delete product" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      message: "Product deleted successfully" 
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function handleBulkUpdateProducts(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const { productIds, updates }: { 
    productIds: string[], 
    updates: Partial<ProductRequest> 
  } = await req.json();

  if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
    return new Response(
      JSON.stringify({ error: "Product IDs required" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Bulk update products
  const { data: products, error: updateError } = await supabase
    .from("products")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .in("id", productIds)
    .select();

  if (updateError) {
    console.error("Error bulk updating products:", updateError);
    return new Response(
      JSON.stringify({ error: "Failed to update products" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      products: products,
      message: `${products?.length || 0} products updated successfully` 
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}
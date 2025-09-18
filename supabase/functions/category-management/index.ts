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

interface CategoryRequest {
  name_ar: string;
  name_en: string;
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

    // For GET requests (public access), no auth required
    if (req.method === "GET") {
      return await handleGetCategories(req);
    }

    // For write operations, require admin authentication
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
    if (path.includes("/category-management/create")) {
      return await handleCreateCategory(req);
    } else if (path.includes("/category-management/update")) {
      return await handleUpdateCategory(req);
    } else if (path.includes("/category-management/delete")) {
      return await handleDeleteCategory(req);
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
    console.error("Unexpected error in category-management function:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

async function handleGetCategories(req: Request): Promise<Response> {
  if (req.method !== "GET") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const { data: categories, error } = await supabase
    .from("categories")
    .select("*")
    .order("name_en", { ascending: true });

  if (error) {
    console.error("Error fetching categories:", error);
    return new Response(
      JSON.stringify({ error: "Failed to fetch categories" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      categories: categories || [] 
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function handleCreateCategory(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const { name_ar, name_en }: CategoryRequest = await req.json();

  // Validate required fields
  if (!name_ar || !name_en) {
    return new Response(
      JSON.stringify({ error: "Both Arabic and English names are required" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Check for duplicates
  const { data: existing, error: duplicateError } = await supabase
    .from("categories")
    .select("id")
    .or(`name_ar.eq.${name_ar},name_en.eq.${name_en}`)
    .single();

  if (duplicateError && duplicateError.code !== "PGRST116") {
    console.error("Error checking for duplicates:", duplicateError);
    return new Response(
      JSON.stringify({ error: "Database error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  if (existing) {
    return new Response(
      JSON.stringify({ error: "Category with this name already exists" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Create category
  const { data: category, error: createError } = await supabase
    .from("categories")
    .insert({
      name_ar: name_ar.trim(),
      name_en: name_en.trim(),
    })
    .select()
    .single();

  if (createError) {
    console.error("Error creating category:", createError);
    return new Response(
      JSON.stringify({ error: "Failed to create category" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      category: category,
      message: "Category created successfully" 
    }),
    {
      status: 201,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function handleUpdateCategory(req: Request): Promise<Response> {
  if (req.method !== "PUT") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const { id, name_ar, name_en }: CategoryRequest & { id: string } = await req.json();

  if (!id) {
    return new Response(
      JSON.stringify({ error: "Category ID required" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  if (!name_ar || !name_en) {
    return new Response(
      JSON.stringify({ error: "Both Arabic and English names are required" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Update category
  const { data: category, error: updateError } = await supabase
    .from("categories")
    .update({
      name_ar: name_ar.trim(),
      name_en: name_en.trim(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (updateError) {
    console.error("Error updating category:", updateError);
    return new Response(
      JSON.stringify({ error: "Failed to update category" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      category: category,
      message: "Category updated successfully" 
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function handleDeleteCategory(req: Request): Promise<Response> {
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
      JSON.stringify({ error: "Category ID required" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Check if category is used by any products
  const { data: products, error: productCheckError } = await supabase
    .from("products")
    .select("id")
    .eq("category", id)
    .limit(1);

  if (productCheckError) {
    console.error("Error checking products:", productCheckError);
    return new Response(
      JSON.stringify({ error: "Database error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  if (products && products.length > 0) {
    return new Response(
      JSON.stringify({ error: "Cannot delete category that is used by products" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Delete category
  const { error: deleteError } = await supabase
    .from("categories")
    .delete()
    .eq("id", id);

  if (deleteError) {
    console.error("Error deleting category:", deleteError);
    return new Response(
      JSON.stringify({ error: "Failed to delete category" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      message: "Category deleted successfully" 
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}
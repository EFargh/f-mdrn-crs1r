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
    if (path.includes("/admin-helpers/orders")) {
      return await handleOrdersData(req);
    } else if (path.includes("/admin-helpers/customers")) {
      return await handleCustomersData(req);
    } else if (path.includes("/admin-helpers/analytics")) {
      return await handleAnalyticsData(req);
    } else if (path.includes("/admin-helpers/update-order-status")) {
      return await handleUpdateOrderStatus(req);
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
    console.error("Unexpected error in admin-helpers function:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

async function handleOrdersData(req: Request): Promise<Response> {
  if (req.method !== "GET") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const url = new URL(req.url);
  const page = parseInt(url.searchParams.get("page") || "1");
  const limit = parseInt(url.searchParams.get("limit") || "20");
  const status = url.searchParams.get("status");
  const search = url.searchParams.get("search");

  let query = supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  // Apply filters
  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  if (search) {
    // Search in order ID or user ID
    query = query.or(`id.ilike.%${search}%,user_id.ilike.%${search}%`);
  }

  // Apply pagination
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  query = query.range(from, to);

  const { data: orders, error: ordersError, count } = await query;

  if (ordersError) {
    console.error("Error fetching orders:", ordersError);
    return new Response(
      JSON.stringify({ error: "Failed to fetch orders" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Get order statistics
  const { data: stats, error: statsError } = await supabase
    .from("orders")
    .select("status, total_amount");

  let orderStats = {
    total: 0,
    pending: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
    totalRevenue: 0,
  };

  if (!statsError && stats) {
    orderStats = stats.reduce((acc, order) => {
      acc.total++;
      acc[order.status as keyof typeof acc]++;
      acc.totalRevenue += parseFloat(order.total_amount.toString());
      return acc;
    }, orderStats);
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      orders: orders || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
      stats: orderStats,
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function handleCustomersData(req: Request): Promise<Response> {
  if (req.method !== "GET") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const url = new URL(req.url);
  const page = parseInt(url.searchParams.get("page") || "1");
  const limit = parseInt(url.searchParams.get("limit") || "20");
  const search = url.searchParams.get("search");

  let query = supabase
    .from("profiles")
    .select("*")
    .eq("is_admin", false)
    .order("created_at", { ascending: false });

  // Apply search filter
  if (search) {
    query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
  }

  // Apply pagination
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  query = query.range(from, to);

  const { data: customers, error: customersError, count } = await query;

  if (customersError) {
    console.error("Error fetching customers:", customersError);
    return new Response(
      JSON.stringify({ error: "Failed to fetch customers" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Get customer statistics and order data
  const customerIds = customers?.map(c => c.id) || [];
  
  let customersWithOrders = customers || [];
  
  if (customerIds.length > 0) {
    // Get order counts and total spending for each customer
    const { data: orderStats, error: orderStatsError } = await supabase
      .from("orders")
      .select("user_id, total_amount")
      .in("user_id", customerIds);

    if (!orderStatsError && orderStats) {
      const statsMap = orderStats.reduce((acc, order) => {
        if (!acc[order.user_id]) {
          acc[order.user_id] = { orderCount: 0, totalSpent: 0 };
        }
        acc[order.user_id].orderCount++;
        acc[order.user_id].totalSpent += parseFloat(order.total_amount.toString());
        return acc;
      }, {} as Record<string, { orderCount: number; totalSpent: number }>);

      customersWithOrders = customers.map(customer => ({
        ...customer,
        orderCount: statsMap[customer.id]?.orderCount || 0,
        totalSpent: statsMap[customer.id]?.totalSpent || 0,
      }));
    }
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      customers: customersWithOrders,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function handleAnalyticsData(req: Request): Promise<Response> {
  if (req.method !== "GET") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const url = new URL(req.url);
  const period = url.searchParams.get("period") || "30"; // days

  try {
    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // Get sales data
    const { data: salesData, error: salesError } = await supabase
      .from("orders")
      .select("created_at, total_amount, status")
      .gte("created_at", startDate.toISOString())
      .lte("created_at", endDate.toISOString());

    if (salesError) {
      console.error("Error fetching sales data:", salesError);
      return new Response(
        JSON.stringify({ error: "Failed to fetch sales data" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Get product performance
    const { data: productPerformance, error: productError } = await supabase
      .from("orders")
      .select("items")
      .gte("created_at", startDate.toISOString());

    if (productError) {
      console.error("Error fetching product performance:", productError);
      return new Response(
        JSON.stringify({ error: "Failed to fetch product performance" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Process sales data by day
    const salesByDay = salesData?.reduce((acc, order) => {
      const date = new Date(order.created_at).toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { revenue: 0, orders: 0 };
      }
      acc[date].revenue += parseFloat(order.total_amount.toString());
      acc[date].orders++;
      return acc;
    }, {} as Record<string, { revenue: number; orders: number }>) || {};

    // Process product performance
    const productStats: Record<string, { sales: number; revenue: number; name: string }> = {};
    
    productPerformance?.forEach(order => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach((item: any) => {
          if (!productStats[item.product_id]) {
            productStats[item.product_id] = {
              sales: 0,
              revenue: 0,
              name: item.name_en || item.name_ar || 'Unknown Product'
            };
          }
          productStats[item.product_id].sales += item.quantity;
          productStats[item.product_id].revenue += item.price * item.quantity;
        });
      }
    });

    // Get top products
    const topProducts = Object.entries(productStats)
      .sort(([,a], [,b]) => b.revenue - a.revenue)
      .slice(0, 10)
      .map(([productId, stats]) => ({
        productId,
        ...stats
      }));

    // Calculate summary metrics
    const totalRevenue = salesData?.reduce((sum, order) => sum + parseFloat(order.total_amount.toString()), 0) || 0;
    const totalOrders = salesData?.length || 0;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const statusCounts = salesData?.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>) || {};

    return new Response(
      JSON.stringify({ 
        success: true, 
        analytics: {
          period: parseInt(period),
          summary: {
            totalRevenue,
            totalOrders,
            averageOrderValue,
            statusCounts,
          },
          salesByDay,
          topProducts,
        }
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in analytics data:", error);
    return new Response(
      JSON.stringify({ error: "Failed to generate analytics" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
}

async function handleUpdateOrderStatus(req: Request): Promise<Response> {
  if (req.method !== "PUT") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const { orderId, status }: { orderId: string; status: string } = await req.json();

  // Validate input
  if (!orderId || !status) {
    return new Response(
      JSON.stringify({ error: "Order ID and status are required" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
  if (!validStatuses.includes(status)) {
    return new Response(
      JSON.stringify({ error: "Invalid status" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // Update order status
  const { data: order, error: updateError } = await supabase
    .from("orders")
    .update({ 
      status: status,
      updated_at: new Date().toISOString()
    })
    .eq("id", orderId)
    .select()
    .single();

  if (updateError) {
    console.error("Error updating order status:", updateError);
    return new Response(
      JSON.stringify({ error: "Failed to update order status" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  // If order is cancelled, restore stock
  if (status === "cancelled" && order.items) {
    for (const item of order.items) {
      const { error: stockError } = await supabase
        .from("products")
        .update({
          stock_quantity: supabase.sql`stock_quantity + ${item.quantity}`,
          in_stock: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.product_id);

      if (stockError) {
        console.error(`Error restoring stock for product ${item.product_id}:`, stockError);
        // Continue with other items even if one fails
      }
    }
  }

  return new Response(
    JSON.stringify({ 
      success: true, 
      order: order,
      message: "Order status updated successfully" 
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}
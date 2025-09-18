import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface HeroCard {
  id?: string;
  title_ar: string;
  title_en: string;
  subtitle_ar: string;
  subtitle_en: string;
  description_ar: string;
  description_en: string;
  offer_ar: string;
  offer_en: string;
  discount_ar: string;
  discount_en: string;
  image: string;
  background_color: string;
  text_color: string;
  accent_color: string;
  hours_ar?: string;
  hours_en?: string;
  rating?: number;
  reviews?: number;
  location_ar?: string;
  location_en?: string;
  is_active: boolean;
  sort_order: number;
  product_id?: string;
  discount_percentage?: number;
  original_price?: number;
  special_price?: number;
  show_add_to_cart?: boolean;
  cta_type?: string;
  created_at?: string;
  updated_at?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const url = new URL(req.url)
    const method = req.method
    const path = url.pathname.split('/').pop()

    // For public endpoints (GET /active), use public client
    if (path === 'active' && method === 'GET') {
      const publicClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? ''
      )
      return await handleGetHeroCards(publicClient, path)
    }

    // Create Supabase client for authenticated operations
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Get the current user for admin operations
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ success: false, error: 'Authentication required' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Check if user is admin
    const { data: profile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single()

    if (profileError || !profile?.is_admin) {
      return new Response(
        JSON.stringify({ success: false, error: 'Admin access required' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    switch (method) {
      case 'GET':
        return await handleGetHeroCards(supabaseClient, path)
      
      case 'POST':
        return await handleCreateHeroCard(supabaseClient, req)
      
      case 'PUT':
        return await handleUpdateHeroCard(supabaseClient, path, req)
      
      case 'DELETE':
        return await handleDeleteHeroCard(supabaseClient, path)
      
      default:
        return new Response(
          JSON.stringify({ success: false, error: 'Method not allowed' }),
          { 
            status: 405, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
    }

  } catch (error) {
    console.error('Hero management error:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: 'Internal server error',
        details: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

async function handleGetHeroCards(supabaseClient: any, path: string) {
  try {
    if (path === 'active') {
      // Get only active hero cards for public display
      const { data, error } = await supabaseClient
        .from('hero_cards')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })

      if (error) throw error

      return new Response(
        JSON.stringify({ success: true, heroCards: data }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    } else {
      // Get all hero cards for admin management
      const { data, error } = await supabaseClient
        .from('hero_cards')
        .select('*')
        .order('sort_order', { ascending: true })

      if (error) throw error

      return new Response(
        JSON.stringify({ success: true, heroCards: data }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }
  } catch (error) {
    console.error('Error fetching hero cards:', error)
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to fetch hero cards' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
}

async function handleCreateHeroCard(supabaseClient: any, req: Request) {
  try {
    const heroCard: HeroCard = await req.json()

    // Validate required fields
    const requiredFields = [
      'title_ar', 'title_en', 'subtitle_ar', 'subtitle_en',
      'description_ar', 'description_en', 'offer_ar', 'offer_en',
      'discount_ar', 'discount_en', 'image'
    ]

    for (const field of requiredFields) {
      if (!heroCard[field as keyof HeroCard]) {
        return new Response(
          JSON.stringify({ success: false, error: `Missing required field: ${field}` }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
      }
    }

    // Set defaults
    heroCard.background_color = heroCard.background_color || 'from-orange-400 to-yellow-500'
    heroCard.text_color = heroCard.text_color || 'text-white'
    heroCard.accent_color = heroCard.accent_color || 'bg-orange-600'
    heroCard.is_active = heroCard.is_active !== undefined ? heroCard.is_active : true
    heroCard.sort_order = heroCard.sort_order || 0
    
    // Set product-related defaults
    heroCard.discount_percentage = heroCard.discount_percentage || 0
    heroCard.original_price = heroCard.original_price || 0
    heroCard.special_price = heroCard.special_price || 0
    heroCard.show_add_to_cart = heroCard.show_add_to_cart !== undefined ? heroCard.show_add_to_cart : false
    heroCard.cta_type = heroCard.cta_type || 'general'

    const { data, error } = await supabaseClient
      .from('hero_cards')
      .insert([heroCard])
      .select()
      .single()

    if (error) throw error

    return new Response(
      JSON.stringify({ success: true, heroCard: data }),
      { 
        status: 201, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  } catch (error) {
    console.error('Error creating hero card:', error)
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to create hero card' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
}

async function handleUpdateHeroCard(supabaseClient: any, path: string, req: Request) {
  try {
    const heroCardId = path
    if (!heroCardId) {
      return new Response(
        JSON.stringify({ success: false, error: 'Hero card ID required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    const updates: Partial<HeroCard> = await req.json()
    updates.updated_at = new Date().toISOString()

    const { data, error } = await supabaseClient
      .from('hero_cards')
      .update(updates)
      .eq('id', heroCardId)
      .select()
      .single()

    if (error) throw error

    return new Response(
      JSON.stringify({ success: true, heroCard: data }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  } catch (error) {
    console.error('Error updating hero card:', error)
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to update hero card' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
}

async function handleDeleteHeroCard(supabaseClient: any, path: string) {
  try {
    const heroCardId = path
    if (!heroCardId) {
      return new Response(
        JSON.stringify({ success: false, error: 'Hero card ID required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    const { error } = await supabaseClient
      .from('hero_cards')
      .delete()
      .eq('id', heroCardId)

    if (error) throw error

    return new Response(
      JSON.stringify({ success: true }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  } catch (error) {
    console.error('Error deleting hero card:', error)
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to delete hero card' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
}

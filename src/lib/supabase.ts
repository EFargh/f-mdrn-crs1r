import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log('🔧 Supabase Configuration Check:');
console.log('📍 URL:', supabaseUrl);
console.log('🔑 Anon Key (first 10 chars):', supabaseAnonKey?.substring(0, 10) + '...');
console.log('✅ Both values exist:', !!(supabaseUrl && supabaseAnonKey));

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables!');
  throw new Error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// Database Types
export interface Database {
  public: {
    Tables: {
      products: {
        Row: {
          id: string;
          name_ar: string;
          name_en: string;
          description_ar: string;
          description_en: string;
          price: number;
          image: string;
          category: string;
          rating: number;
          reviews: number;
          in_stock: boolean;
          stock_quantity: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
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
          stock_quantity?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name_ar?: string;
          name_en?: string;
          description_ar?: string;
          description_en?: string;
          price?: number;
          image?: string;
          category?: string;
          rating?: number;
          reviews?: number;
          in_stock?: boolean;
          stock_quantity?: number;
          updated_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          is_admin: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          is_admin?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          is_admin?: boolean;
          updated_at?: string;
        };
      };
      cart_items: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          quantity: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          quantity: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_id?: string;
          quantity?: number;
          updated_at?: string;
        };
      };
      store_settings: {
        Row: {
          id: string;
          key: string;
          value: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          key: string;
          value: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          key?: string;
          value?: any;
          updated_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          total_amount: number;
          status: string;
          items: any;
          shipping_address: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          total_amount: number;
          status?: string;
          items: any;
          shipping_address?: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          total_amount?: number;
          status?: string;
          items?: any;
          shipping_address?: any;
          updated_at?: string;
        };
      };
      hero_cards: {
        Row: {
          id: string;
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
          created_at: string;
          updated_at: string;
        };
        Insert: {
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
          background_color?: string;
          text_color?: string;
          accent_color?: string;
          hours_ar?: string;
          hours_en?: string;
          rating?: number;
          reviews?: number;
          location_ar?: string;
          location_en?: string;
          is_active?: boolean;
          sort_order?: number;
          product_id?: string;
          discount_percentage?: number;
          original_price?: number;
          special_price?: number;
          show_add_to_cart?: boolean;
          cta_type?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title_ar?: string;
          title_en?: string;
          subtitle_ar?: string;
          subtitle_en?: string;
          description_ar?: string;
          description_en?: string;
          offer_ar?: string;
          offer_en?: string;
          discount_ar?: string;
          discount_en?: string;
          image?: string;
          background_color?: string;
          text_color?: string;
          accent_color?: string;
          hours_ar?: string;
          hours_en?: string;
          rating?: number;
          reviews?: number;
          location_ar?: string;
          location_en?: string;
          is_active?: boolean;
          sort_order?: number;
          product_id?: string;
          discount_percentage?: number;
          original_price?: number;
          special_price?: number;
          show_add_to_cart?: boolean;
          cta_type?: string;
          updated_at?: string;
        };
      };
    };
  };
}
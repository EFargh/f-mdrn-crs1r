export interface Product {
  id: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  in_stock: boolean;
  stock_quantity: number;
  reviews?: number;
  created_at?: string;
}

export function productRowToProduct(row: any): Product {
  return {
    id: row.id,
    name_ar: row.name_ar,
    name_en: row.name_en,
    description_ar: row.description_ar,
    description_en: row.description_en,
    price: row.price,
    image: row.image,
    category: row.category,
    rating: row.rating,
    in_stock: row.in_stock,
    stock_quantity: row.stock_quantity || 0,
    reviews: row.reviews ?? 0,
    created_at: row.created_at,
  };
}

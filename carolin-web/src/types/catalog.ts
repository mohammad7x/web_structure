// src/types/catalog.ts

export interface Category {
  id: number;
  name: string;
  slug: string;
  children: Category[]; // Recursive — mirrors backend self-referential structure
}

export interface ProductVariant {
  id: number;
  sku: string;
  attributes: Record<string, unknown>; // JSONField from Django
  price_override: number | null;
  stock_quantity: number;
}

export interface Product {
  id: number;
  title: string;
  slug: string;
  base_price: number;
  variants: ProductVariant[];
}

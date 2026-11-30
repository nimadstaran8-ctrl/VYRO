import type { Review } from './review.ts';

export type Category = 'hat' | 'glasses';

export type Style = 'Street' | 'Minimal' | 'Classic' | 'Sport' | 'Luxury' | 'Casual';

export type Color = 'Black' | 'White' | 'Brown' | 'Beige' | 'Green' | 'Blue' | 'Gold';

export type SortOption = 'featured' | 'newest' | 'price-low' | 'price-high' | 'best-rated';

export type ProductStatus = 'active' | 'draft' | 'out-of-stock';

export interface Product {
  id: string;
  name: string;
  nameFa?: string;
  slug: string;
  category: Category;
  priceUSD: number;
  oldPriceUSD?: number;
  description: string;
  images: string[];
  primaryImage?: string;
  status?: ProductStatus;
  colors: Color[];
  sizes: string[];
  rating: number;
  reviewCount: number;
  reviews: Review[];
  stock: number;
  tags: string[];
  style: Style;
  featured: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  isLimited?: boolean;
}

export interface AdminProduct extends Omit<Product, 'price' | 'oldPrice'> {
  price?: number;
  oldPrice?: number;
}

export function getPriceUSD(product: Product): number {
  return product.priceUSD;
}

export function getOldPriceUSD(product: Product): number | undefined {
  return product.oldPriceUSD;
}

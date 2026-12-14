export type Product = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  shortDescription?: string | null;
  basePrice: string;
  compareAtPrice?: string | null;
  isActive: boolean;
  isFeatured: boolean;
  brand?: { id: string; name: string; slug: string } | null;
  category?: { id: string; name: string; slug: string } | null;
  images: Array<{ id: string; url: string; alt?: string | null; isPrimary: boolean; sortOrder: number }>;
  variants: Array<{
    id: string;
    sku: string;
    price: string;
    size?: { id: string; name: string } | null;
    color?: { id: string; name: string; code: string } | null;
    isActive: boolean;
  }>;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  parentId?: string | null;
  level: number;
  sortOrder: number;
  isActive: boolean;
};

export type Order = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: string;
  currency: string;
  createdAt: string;
  items: Array<{
    id: string;
    quantity: number;
    unitPrice: string;
    total: string;
    size?: string | null;
    color?: string | null;
    sku: string;
    variant: { id: string; sku: string; size?: { name: string } | null; color?: { name: string } | null };
  }>;
};

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
};

export type Paginated<T> = {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
};
export { ContentType } from "./content";

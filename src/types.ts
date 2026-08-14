export type Category =
  | "electronics"
  | "apparel"
  | "home"
  | "sports"
  | "beauty"
  | "accessories";

export type ProductColor = {
  name: string;
  hex: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockCount: number;
  colors: ProductColor[];
  sizes: string[];
  tags: string[];
  description: string;
  details: string[];
  images: string[];
  featured?: boolean;
  bestseller?: boolean;
  createdAt: string;
};

export type CartItem = {
  productId: string;
  quantity: number;
  color?: string;
  size?: string;
};

export type ShippingMethod = "standard" | "express" | "overnight";

export type Order = {
  id: string;
  createdAt: string;
  email: string;
  items: (CartItem & { name: string; price: number; image: string })[];
  shipping: {
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    phone: string;
  };
  shippingMethod: ShippingMethod;
  paymentLast4: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  tax: number;
  total: number;
  coupon?: string;
};

export type User = {
  email: string;
  firstName: string;
  lastName: string;
};

export const CATEGORIES: { id: Category; label: string; blurb: string; image: string }[] = [
  {
    id: "electronics",
    label: "Electronics",
    blurb: "Sound, screens, and tools",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80&fm=jpg",
  },
  {
    id: "apparel",
    label: "Apparel",
    blurb: "Everyday layers",
    image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80&fm=jpg",
  },
  {
    id: "home",
    label: "Home",
    blurb: "Rooms worth lingering in",
    image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=800&q=80&fm=jpg",
  },
  {
    id: "sports",
    label: "Sports",
    blurb: "Move with intent",
    image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=80&fm=jpg",
  },
  {
    id: "beauty",
    label: "Beauty",
    blurb: "Rituals, bottled",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80&fm=jpg",
  },
  {
    id: "accessories",
    label: "Accessories",
    blurb: "The finishing pieces",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80&fm=jpg",
  },
];

export const SHIPPING_METHODS: {
  id: ShippingMethod;
  label: string;
  detail: string;
  price: number;
}[] = [
  { id: "standard", label: "Standard", detail: "5–7 business days", price: 5.99 },
  { id: "express", label: "Express", detail: "2–3 business days", price: 12.99 },
  { id: "overnight", label: "Overnight", detail: "Next business day", price: 24.99 },
];

export const TAX_RATE = 0.085;
export const FREE_SHIPPING_THRESHOLD = 100;
export const COUPONS: Record<string, { type: "percent" | "shipping"; value: number }> = {
  SAVE10: { type: "percent", value: 0.1 },
  WELCOME20: { type: "percent", value: 0.2 },
  FREESHIP: { type: "shipping", value: 0 },
};

import type { CartItem, Product, ShippingMethod } from "../types";
import { COUPONS, FREE_SHIPPING_THRESHOLD, SHIPPING_METHODS, TAX_RATE } from "../types";
import { PRODUCTS } from "../data/products";

export function formatMoney(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

export function cartKey(item: Pick<CartItem, "productId" | "color" | "size">) {
  return [item.productId, item.color ?? "", item.size ?? ""].join("::");
}

export function resolveProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function linePrice(item: CartItem) {
  const product = resolveProduct(item.productId);
  if (!product) return 0;
  return product.price * item.quantity;
}

export type Totals = {
  subtotal: number;
  shipping: number;
  discount: number;
  tax: number;
  total: number;
  itemCount: number;
};

export function computeTotals(
  items: CartItem[],
  shippingMethod: ShippingMethod = "standard",
  coupon?: string,
): Totals {
  const subtotal = items.reduce((sum, item) => sum + linePrice(item), 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const method = SHIPPING_METHODS.find((m) => m.id === shippingMethod)!;
  let shipping = subtotal >= FREE_SHIPPING_THRESHOLD && method.id === "standard" ? 0 : method.price;
  if (subtotal === 0) shipping = 0;

  const code = coupon?.toUpperCase().trim();
  const offer = code ? COUPONS[code] : undefined;
  let discount = 0;
  if (offer?.type === "percent") discount = round(subtotal * offer.value);
  if (offer?.type === "shipping") shipping = 0;

  const taxable = Math.max(0, subtotal - discount);
  const tax = round(taxable * TAX_RATE);
  const total = round(taxable + tax + shipping);

  return { subtotal, shipping, discount, tax, total, itemCount };
}

export function round(n: number) {
  return Math.round(n * 100) / 100;
}

export function stars(rating: number) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return { full, half, empty: 5 - full - (half ? 1 : 0) };
}

export function luhnValid(num: string) {
  const digits = num.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export function isDeclinedCard(num: string) {
  return num.replace(/\s/g, "") === "4000000000000002";
}

export function orderId() {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `ORD-${n}`;
}

# Lumen Market

A full storefront for Playwright (and other E2E) testing. Client-side only — cart, session, and orders live in `localStorage`.

## Run

```bash
npm install
npm run dev
```

App: [http://localhost:4756](http://localhost:4756)

## Catalog

36 products across **electronics, apparel, home, sports, beauty, accessories**. Two items are out of stock (`prod-015`, `prod-026`). Sale items have a compare-at price.

Product IDs are stable: `prod-001` … `prod-036`.

## Test accounts and payments

| What | Value |
| --- | --- |
| Demo login | `demo@lumen.test` / `password123` |
| Any other login | email with `@`, password ≥ 6 chars |
| Success card | `4242 4242 4242 4242` |
| Declined card | `4000 0000 0000 0002` |
| Expiry / CVV | `12/28` / `123` |
| Coupons | `SAVE10` (10%), `WELCOME20` (20%), `FREESHIP` |
| Free standard shipping | Subtotal ≥ $100 |

ZIP must be 5 digits (`94105`). Card numbers are Luhn-checked.

## Routes

- `/` home
- `/products` catalog (filters via query string)
- `/product/:id` product detail
- `/cart` cart
- `/checkout` 4-step checkout
- `/order/:orderId` confirmation
- `/login` `/register` `/account`

Query params on `/products`: `q`, `category`, `minPrice`, `maxPrice`, `rating`, `brand` (comma-separated), `inStock=true`, `sale=true`, `sort` (`featured` \| `newest` \| `price-asc` \| `price-desc` \| `rating`).

Example: `/products?category=electronics&minPrice=100&sort=price-asc`

## Suggested locators

Prefer `getByTestId` / `getByRole`. Stable IDs:

- Search: `search-input`, `search-button`
- Nav: `nav-cart`, `cart-badge`, `nav-category-electronics`, `nav-login`
- Grid: `product-grid`, `product-card-prod-001`, `add-to-cart-prod-001`
- Filters: `filters`, `filter-category-apparel`, `filter-price-min`, `filter-brand-sony`, `sort-select`, `filters-clear`, `no-results`
- PDP: `pdp-add-to-cart`, `pdp-qty-increase`, `size-m`, `color-black`
- Cart: `cart-page`, `empty-cart`, `checkout-button`, `cart-remove-prod-001`
- Checkout: `checkout-email`, `checkout-continue-shipping`, `shipping-express`, `checkout-card-number`, `place-order`
- Confirmation: `order-confirmation`, `order-number`, `order-total`

## Sample Playwright flow

```ts
await page.goto("/");
await page.getByTestId("add-to-cart-prod-001").click();
await page.getByTestId("nav-cart").click();
await expect(page.getByTestId("cart-badge")).toHaveText("1");
await page.getByTestId("checkout-button").click();
await page.getByTestId("checkout-email").fill("qa@lumen.test");
await page.getByTestId("checkout-first-name").fill("Ada");
await page.getByTestId("checkout-last-name").fill("Lovelace");
await page.getByTestId("checkout-address").fill("1 Market St");
await page.getByTestId("checkout-city").fill("San Francisco");
await page.getByTestId("checkout-state").fill("CA");
await page.getByTestId("checkout-zip").fill("94105");
await page.getByTestId("checkout-phone").fill("4155550100");
await page.getByTestId("checkout-continue-shipping").click();
await page.getByTestId("checkout-continue-payment").click();
await page.getByTestId("checkout-card-name").fill("Ada Lovelace");
await page.getByTestId("checkout-card-number").fill("4242424242424242");
await page.getByTestId("checkout-expiry").fill("12/28");
await page.getByTestId("checkout-cvv").fill("123");
await page.getByTestId("checkout-continue-review").click();
await page.getByTestId("place-order").click();
await expect(page.getByTestId("order-confirmation")).toBeVisible();
```

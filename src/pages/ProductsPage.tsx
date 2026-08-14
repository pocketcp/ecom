import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { PRODUCTS } from "../data/products";
import { CATEGORIES } from "../types";
import { FilterSidebar } from "../components/FilterSidebar";
import { ProductCard } from "../components/ProductCard";
import type { Product } from "../types";

function sortProducts(list: Product[], sort: string) {
  const copy = [...list];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "rating":
      return copy.sort((a, b) => b.rating - a.rating);
    case "newest":
      return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    default:
      return copy.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }
}

export function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "";
  const q = params.get("q") ?? "";
  const sort = params.get("sort") ?? "featured";

  const filtered = useMemo(() => {
    const min = Number(params.get("minPrice") || 0);
    const max = Number(params.get("maxPrice") || Infinity);
    const rating = Number(params.get("rating") || 0);
    const brands = params.get("brand")?.split(",").filter(Boolean) ?? [];
    const inStock = params.get("inStock") === "true";
    const sale = params.get("sale") === "true";
    const query = q.trim().toLowerCase();

    const list = PRODUCTS.filter((p) => {
      if (category && p.category !== category) return false;
      if (p.price < min || p.price > max) return false;
      if (rating && p.rating < rating) return false;
      if (brands.length && !brands.includes(p.brand)) return false;
      if (inStock && !p.inStock) return false;
      if (sale && !(p.compareAtPrice && p.compareAtPrice > p.price)) return false;
      if (query) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return sortProducts(list, sort);
  }, [params, category, q, sort]);

  const label = CATEGORIES.find((c) => c.id === category)?.label ?? "All products";

  return (
    <div className="catalog" data-testid="products-page">
      <FilterSidebar />
      <div>
        <div className="catalog-head">
          <div>
            <p className="eyebrow">{q ? `Search: ${q}` : "Catalog"}</p>
            <h1 data-testid="catalog-title">{label}</h1>
            <p className="muted" data-testid="result-count">
              {filtered.length} {filtered.length === 1 ? "item" : "items"}
            </p>
          </div>
          <label className="sort">
            Sort
            <select
              value={sort}
              data-testid="sort-select"
              onChange={(e) => {
                const next = new URLSearchParams(params);
                next.set("sort", e.target.value);
                setParams(next);
              }}
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </label>
        </div>
        {filtered.length === 0 ? (
          <div className="empty" data-testid="no-results">
            <h2>No matches</h2>
            <p>Try clearing a filter or searching a broader term.</p>
          </div>
        ) : (
          <div className="product-grid" data-testid="product-grid">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

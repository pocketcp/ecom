import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { CATEGORIES } from "../types";
import { getBrands } from "../data/products";

export function FilterSidebar() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "";
  const brands = useMemo(() => getBrands(category || undefined), [category]);
  const selectedBrands = params.get("brand")?.split(",").filter(Boolean) ?? [];
  const rating = params.get("rating") ?? "";

  function set(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }

  function toggleBrand(brand: string) {
    const current = params.get("brand")?.split(",").filter(Boolean) ?? [];
    const next = current.includes(brand) ? current.filter((b) => b !== brand) : [...current, brand];
    set("brand", next.join(","));
  }

  return (
    <aside className="filters" data-testid="filters">
      <div className="filter-head">
        <h2>Filters</h2>
        <button
          type="button"
          className="text-btn"
          data-testid="filters-clear"
          onClick={() => {
            const q = params.get("q");
            setParams(q ? { q } : {});
          }}
        >
          Clear
        </button>
      </div>

      <fieldset>
        <legend>Category</legend>
        <div className="chip-row">
          <label className="chip">
            <input
              type="radio"
              name="category"
              checked={!category}
              data-testid="filter-category-all"
              onChange={() => set("category", "")}
            />
            All
          </label>
          {CATEGORIES.map((c) => (
            <label key={c.id} className="chip">
              <input
                type="radio"
                name="category"
                value={c.id}
                checked={category === c.id}
                data-testid={`filter-category-${c.id}`}
                onChange={() => set("category", c.id)}
              />
              {c.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Price</legend>
        <div className="price-row">
          <label className="field">
            Min
            <input
              className="field-input"
              type="number"
              min={0}
              placeholder="0"
              value={params.get("minPrice") ?? ""}
              data-testid="filter-price-min"
              onChange={(e) => set("minPrice", e.target.value)}
            />
          </label>
          <label className="field">
            Max
            <input
              className="field-input"
              type="number"
              min={0}
              placeholder="2000"
              value={params.get("maxPrice") ?? ""}
              data-testid="filter-price-max"
              onChange={(e) => set("maxPrice", e.target.value)}
            />
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>Rating</legend>
        <div className="chip-row">
          <label className="chip">
            <input
              type="radio"
              name="rating"
              checked={!rating}
              data-testid="filter-rating-any"
              onChange={() => set("rating", "")}
            />
            Any
          </label>
          {[4, 3, 2].map((r) => (
            <label key={r} className="chip">
              <input
                type="radio"
                name="rating"
                checked={rating === String(r)}
                data-testid={`filter-rating-${r}`}
                onChange={() => set("rating", String(r))}
              />
              {r}+
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Brand</legend>
        <div className="check-list">
          {brands.map((b) => (
            <label key={b} className="check">
              <input
                type="checkbox"
                checked={selectedBrands.includes(b)}
                data-testid={`filter-brand-${b.toLowerCase().replace(/\s+/g, "-")}`}
                onChange={() => toggleBrand(b)}
              />
              {b}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Availability</legend>
        <label className="check">
          <input
            type="checkbox"
            checked={params.get("inStock") === "true"}
            data-testid="filter-in-stock"
            onChange={(e) => set("inStock", e.target.checked ? "true" : "")}
          />
          In stock only
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={params.get("sale") === "true"}
            data-testid="filter-sale"
            onChange={(e) => set("sale", e.target.checked ? "true" : "")}
          />
          On sale
        </label>
      </fieldset>
    </aside>
  );
}

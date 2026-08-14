import { Link } from "react-router-dom";
import { CATEGORIES } from "../types";
import { PRODUCTS } from "../data/products";
import { ProductCard } from "../components/ProductCard";

const HERO =
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80&fm=jpg";

export function HomePage() {
  const featured = PRODUCTS.filter((p) => p.featured).slice(0, 8);
  const bestsellers = PRODUCTS.filter((p) => p.bestseller).slice(0, 4);

  return (
    <div data-testid="home-page">
      <section className="hero" data-testid="hero">
        <div className="hero-copy">
          <p className="eyebrow">Spring catalog</p>
          <h1>Objects that earn their keep.</h1>
          <p className="hero-lede">
            Six departments, one checkout. Built so the path from browse to paid is boring in the best way.
          </p>
          <div className="hero-actions">
            <Link to="/products" className="btn" data-testid="hero-shop">
              Shop all
            </Link>
            <Link to="/products?sale=true" className="btn ghost" data-testid="hero-sale">
              Shop sale
            </Link>
          </div>
        </div>
        <div className="hero-visual">
          <img src={HERO} alt="Lumen store interior" referrerPolicy="no-referrer" />
        </div>
      </section>

      <section className="section" data-testid="category-grid">
        <div className="section-head">
          <h2>Departments</h2>
        </div>
        <div className="category-grid">
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to={`/products?category=${c.id}`}
              className="category-tile"
              data-testid={`category-tile-${c.id}`}
            >
              <img src={c.image} alt="" referrerPolicy="no-referrer" />
              <span className="category-tile-copy">
                <span>{c.label}</span>
                <small>{c.blurb}</small>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Featured</h2>
          <Link to="/products" className="header-link">
            View all
          </Link>
        </div>
        <div className="product-grid" data-testid="featured-grid">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <section className="promo" data-testid="promo-banner">
        <p>Free standard shipping over $100 · SAVE10 · WELCOME20 · FREESHIP</p>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Bestsellers</h2>
        </div>
        <div className="product-grid" data-testid="bestseller-grid">
          {bestsellers.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { CATEGORIES } from "../types";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "./Toast";

export function Header() {
  const { itemCount } = useCart();
  const { user, logout } = useAuth();
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const activeCategory = params.get("category");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setQ(params.get("q") ?? "");
  }, [params]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    const next = q.trim();
    navigate(next ? `/products?q=${encodeURIComponent(next)}` : "/products");
    setOpen(false);
  }

  return (
    <header className="site-header" data-testid="header">
      <div className="header-bar">
        <div className="header-left">
          <button
            className="icon-btn menu-btn"
            data-testid="nav-menu"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
          <Link to="/" className="logo" data-testid="logo">
            Lumen
          </Link>
        </div>
        <form className="search" onSubmit={onSearch} data-testid="search-form">
          <input
            data-testid="search-input"
            type="search"
            placeholder="Search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search products"
          />
          <button type="submit" data-testid="search-button">
            Search
          </button>
        </form>
        <nav className="header-actions">
          {user ? (
            <>
              <Link to="/account" className="header-link" data-testid="nav-account">
                {user.firstName}
              </Link>
              <button type="button" className="header-link" data-testid="nav-logout" onClick={logout}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/login" className="header-link" data-testid="nav-login">
              Sign in
            </Link>
          )}
          <Link to="/cart" className="cart-link" data-testid="nav-cart" aria-label={`Cart, ${itemCount} items`}>
            Cart
            <span className="cart-badge" data-testid="cart-badge">
              {itemCount}
            </span>
          </Link>
        </nav>
      </div>
      <nav className={`category-nav ${open ? "is-open" : ""}`} data-testid="category-nav">
        <Link
          to="/products"
          data-testid="nav-all"
          className={location.pathname === "/products" && !activeCategory ? "active" : ""}
          onClick={() => setOpen(false)}
        >
          All
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            to={`/products?category=${c.id}`}
            data-testid={`nav-category-${c.id}`}
            className={activeCategory === c.id ? "active" : ""}
            onClick={() => setOpen(false)}
          >
            {c.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function Footer() {
  const toast = useToast();
  const [subscribed, setSubscribed] = useState(false);

  return (
    <footer className="site-footer" data-testid="footer">
      <div className="footer-inner">
        <div>
          <p className="logo">Lumen</p>
          <p className="muted">Free standard shipping over $100. Returns within 30 days.</p>
        </div>
        <form
          className="newsletter"
          data-testid="newsletter-form"
          onSubmit={(e) => {
            e.preventDefault();
            setSubscribed(true);
            toast("You’re on the list.");
          }}
        >
          <label htmlFor="newsletter-email">Notes from the shop</label>
          <div className="newsletter-row">
            <input
              id="newsletter-email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              data-testid="newsletter-email"
            />
            <button type="submit" className="btn" data-testid="newsletter-submit">
              Subscribe
            </button>
          </div>
          {subscribed && (
            <p className="muted tiny" data-testid="newsletter-success">
              You’re on the list.
            </p>
          )}
        </form>
      </div>
    </footer>
  );
}

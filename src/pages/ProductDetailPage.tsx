import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProduct, PRODUCTS } from "../data/products";
import { formatMoney } from "../utils/money";
import { useCart } from "../context/CartContext";
import { useToast } from "../components/Toast";
import { QuantitySelector } from "../components/QuantitySelector";
import { ProductCard } from "../components/ProductCard";

export function ProductDetailPage() {
  const { id } = useParams();
  return <ProductDetailInner key={id} id={id} />;
}

function ProductDetailInner({ id }: { id: string | undefined }) {
  const product = id ? getProduct(id) : undefined;
  const { addItem } = useCart();
  const toast = useToast();
  const [image, setImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [color, setColor] = useState(product?.colors[0]?.name);
  const [size, setSize] = useState(product?.sizes[0]);
  const [error, setError] = useState("");

  const related = useMemo(() => {
    if (!product) return [];
    return PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  }, [product]);

  if (!product) {
    return (
      <div className="empty" data-testid="product-not-found">
        <h1>Product not found</h1>
        <Link to="/products">Back to catalog</Link>
      </div>
    );
  }

  const sale = Boolean(product.compareAtPrice && product.compareAtPrice > product.price);

  function add() {
    if (product!.sizes.length && !size) {
      setError("Select a size");
      return;
    }
    setError("");
    const result = addItem({
      productId: product!.id,
      quantity: qty,
      color,
      size,
    });
    if (result.ok) toast(`${product!.name} added to cart`);
    else toast(result.reason ?? "Could not add to cart", "error");
  }

  return (
    <div className="pdp" data-testid="product-detail">
      <nav className="crumbs" data-testid="breadcrumbs">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to={`/products?category=${product.category}`}>{product.category}</Link>
        <span>/</span>
        <span>{product.name}</span>
      </nav>

      <div className="pdp-grid">
        <div className="gallery">
          <img
            src={product.images[image]}
            alt={product.name}
            data-testid="product-image"
            referrerPolicy="no-referrer"
          />
          <div className="thumbs">
            {product.images.map((src, i) => (
              <button
                key={src}
                type="button"
                className={i === image ? "is-active" : ""}
                data-testid={`product-thumb-${i}`}
                onClick={() => setImage(i)}
              >
                <img src={src} alt="" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        </div>

        <div className="pdp-info">
          <p className="brand" data-testid="product-brand">
            {product.brand}
          </p>
          <h1 data-testid="product-name">{product.name}</h1>
          <p className="rating">
            <span data-testid="product-review-count">
              {product.rating.toFixed(1)} · {product.reviewCount.toLocaleString()} reviews
            </span>
          </p>
          <p className="price xl">
            <span data-testid="product-price">{formatMoney(product.price)}</span>
            {sale && <s data-testid="product-compare-price">{formatMoney(product.compareAtPrice!)}</s>}
          </p>
          <p className="lede">{product.description}</p>
          <p
            className={`stock ${product.inStock ? "ok" : "no"}`}
            data-testid="product-stock"
          >
            {product.inStock ? `${product.stockCount} in stock` : "Out of stock"}
          </p>

          {product.colors.length > 0 && (
            <fieldset className="swatches">
              <legend>Color</legend>
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  className={color === c.name ? "is-active" : ""}
                  style={{ background: c.hex }}
                  aria-label={c.name}
                  title={c.name}
                  data-testid={`color-${c.name.toLowerCase().replace(/\s+/g, "-")}`}
                  onClick={() => setColor(c.name)}
                />
              ))}
              <span data-testid="selected-color">{color}</span>
            </fieldset>
          )}

          {product.sizes.length > 0 && (
            <fieldset className="sizes">
              <legend>Size</legend>
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={size === s ? "is-active" : ""}
                  data-testid={`size-${s.toLowerCase().replace(/\s+/g, "-")}`}
                  onClick={() => {
                    setSize(s);
                    setError("");
                  }}
                >
                  {s}
                </button>
              ))}
            </fieldset>
          )}

          {error && (
            <p className="field-error" data-testid="pdp-error">
              {error}
            </p>
          )}

          <div className="pdp-actions">
            <QuantitySelector
              value={qty}
              min={1}
              max={Math.max(1, product.stockCount)}
              onChange={setQty}
              testId="pdp-qty"
            />
            <button
              type="button"
              className="btn"
              data-testid="pdp-add-to-cart"
              disabled={!product.inStock}
              onClick={add}
            >
              {product.inStock ? "Add to cart" : "Out of stock"}
            </button>
          </div>

          <ul className="details" data-testid="product-details">
            {product.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      </div>

      <section className="section">
        <h2>You may also like</h2>
        <div className="product-grid" data-testid="related-grid">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}

import { Link } from "react-router-dom";
import type { Product } from "../types";
import { formatMoney } from "../utils/money";
import { useCart } from "../context/CartContext";
import { useToast } from "./Toast";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const toast = useToast();
  const sale = Boolean(product.compareAtPrice && product.compareAtPrice > product.price);

  function add(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const result = addItem({
      productId: product.id,
      quantity: 1,
      color: product.colors[0]?.name,
      size: product.sizes[0],
    });
    if (result.ok) toast(`${product.name} added to cart`);
    else toast(result.reason ?? "Could not add to cart", "error");
  }

  return (
    <article className="product-card" data-testid={`product-card-${product.id}`}>
      <Link to={`/product/${product.id}`} data-testid={`product-link-${product.id}`} className="card-link">
        <div className="card-media">
          <img src={product.images[0]} alt={product.name} width={900} height={900} referrerPolicy="no-referrer" />
          {sale && <span className="badge sale">Sale</span>}
          {!product.inStock && <span className="badge stock">Out of stock</span>}
          {product.bestseller && product.inStock && !sale && <span className="badge">Bestseller</span>}
        </div>
        <div className="card-body">
          <p className="brand">{product.brand}</p>
          <h3>{product.name}</h3>
          <p className="rating" data-testid={`product-rating-${product.id}`}>
            {product.rating.toFixed(1)} · {product.reviewCount.toLocaleString()} reviews
          </p>
        </div>
      </Link>
      <div className="card-footer">
        <p className="price">
          <span data-testid={`product-price-${product.id}`}>{formatMoney(product.price)}</span>
          {sale && <s>{formatMoney(product.compareAtPrice!)}</s>}
        </p>
        <button
          type="button"
          className="btn ghost sm"
          data-testid={`add-to-cart-${product.id}`}
          disabled={!product.inStock}
          onClick={add}
        >
          {product.inStock ? "Add" : "Sold out"}
        </button>
      </div>
    </article>
  );
}

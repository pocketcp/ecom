import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { QuantitySelector } from "../components/QuantitySelector";
import { computeTotals, formatMoney, resolveProduct, cartKey } from "../utils/money";
import { FREE_SHIPPING_THRESHOLD } from "../types";

export function CartPage() {
  const { items, updateQty, removeItem } = useCart();
  const totals = computeTotals(items);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.subtotal);

  if (items.length === 0) {
    return (
      <div className="empty" data-testid="empty-cart">
        <h1>Your cart is empty</h1>
        <p>Nothing here yet. The catalog is patient.</p>
        <Link to="/products" className="btn" data-testid="empty-cart-cta">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page" data-testid="cart-page">
      <h1>Cart</h1>
      {remaining > 0 ? (
        <p className="note" data-testid="free-shipping-note">
          Add {formatMoney(remaining)} for free standard shipping.
        </p>
      ) : (
        <p className="note ok" data-testid="free-shipping-unlocked">
          Free standard shipping unlocked.
        </p>
      )}
      <div className="cart-layout">
        <ul className="cart-list" data-testid="cart-list">
          {items.map((item) => {
            const product = resolveProduct(item.productId);
            if (!product) return null;
            const key = cartKey(item);
            return (
              <li key={key} className="cart-item" data-testid={`cart-item-${product.id}`}>
                <Link to={`/product/${product.id}`}>
                  <img src={product.images[0]} alt="" referrerPolicy="no-referrer" />
                </Link>
                <div>
                  <Link to={`/product/${product.id}`}>
                    <p className="brand">{product.brand}</p>
                    <h2>{product.name}</h2>
                  </Link>
                  {item.color && <p className="muted">Color: {item.color}</p>}
                  {item.size && <p className="muted">Size: {item.size}</p>}
                  <p className="price">{formatMoney(product.price)}</p>
                  <div className="cart-item-actions">
                    <QuantitySelector
                      value={item.quantity}
                      min={1}
                      max={product.stockCount}
                      onChange={(n) => updateQty(item, n)}
                      testId={`cart-qty-${product.id}`}
                    />
                    <button
                      type="button"
                      className="text-btn"
                      data-testid={`cart-remove-${product.id}`}
                      onClick={() => removeItem(item)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <p className="line-total" data-testid={`cart-line-total-${product.id}`}>
                  {formatMoney(product.price * item.quantity)}
                </p>
              </li>
            );
          })}
        </ul>
        <aside className="summary" data-testid="cart-summary">
          <h2>Summary</h2>
          <dl>
            <div>
              <dt>Subtotal</dt>
              <dd data-testid="cart-subtotal">{formatMoney(totals.subtotal)}</dd>
            </div>
            <div>
              <dt>Estimated tax</dt>
              <dd data-testid="cart-tax">{formatMoney(totals.tax)}</dd>
            </div>
            <div className="total">
              <dt>Estimated total</dt>
              <dd data-testid="cart-total">{formatMoney(totals.subtotal + totals.tax)}</dd>
            </div>
          </dl>
          <p className="muted tiny">Shipping calculated at checkout.</p>
          <Link to="/checkout" className="btn block" data-testid="checkout-button">
            Checkout
          </Link>
          <Link to="/products" className="text-btn center" data-testid="continue-shopping">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}

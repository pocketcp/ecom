import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { formatMoney } from "../utils/money";

export function OrderConfirmationPage() {
  const { orderId } = useParams();
  const { orders } = useAuth();
  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="empty" data-testid="order-not-found">
        <h1>Order not found</h1>
        <p>This confirmation is stored in this browser only.</p>
        <Link to="/products" className="btn">
          Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="confirm" data-testid="order-confirmation">
      <p className="eyebrow">Thank you</p>
      <h1>Order placed</h1>
      <p>
        Confirmation <strong data-testid="order-number">{order.id}</strong> sent to{" "}
        <span data-testid="order-email">{order.email}</span>.
      </p>
      <ul className="confirm-items" data-testid="order-items">
        {order.items.map((item) => (
          <li key={item.productId + (item.size ?? "") + (item.color ?? "")}>
            <img src={item.image} alt="" referrerPolicy="no-referrer" />
            <span>
              {item.name} × {item.quantity}
            </span>
            <em>{formatMoney(item.price * item.quantity)}</em>
          </li>
        ))}
      </ul>
      <dl className="summary compact">
        <div>
          <dt>Total</dt>
          <dd data-testid="order-total">{formatMoney(order.total)}</dd>
        </div>
      </dl>
      <div className="hero-actions">
        <Link to="/products" className="btn" data-testid="order-continue">
          Continue shopping
        </Link>
        <Link to="/account" className="btn ghost" data-testid="order-account">
          View orders
        </Link>
      </div>
    </div>
  );
}

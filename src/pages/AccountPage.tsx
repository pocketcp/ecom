import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { formatMoney } from "../utils/money";

export function AccountPage() {
  const { user, orders, logout } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="account" data-testid="account-page">
      <div className="account-head">
        <div>
          <p className="eyebrow">Account</p>
          <h1 data-testid="account-name">
            {user.firstName} {user.lastName}
          </h1>
          <p className="muted" data-testid="account-email">
            {user.email}
          </p>
        </div>
        <button type="button" className="btn ghost" data-testid="account-logout" onClick={logout}>
          Sign out
        </button>
      </div>
      <h2>Orders</h2>
      {orders.length === 0 ? (
        <p className="muted" data-testid="no-orders">
          No orders yet.
        </p>
      ) : (
        <ul className="order-list" data-testid="order-list">
          {orders.map((order) => (
            <li key={order.id} data-testid={`order-row-${order.id}`}>
              <Link to={`/order/${order.id}`}>
                <strong>{order.id}</strong>
                <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                <em>{formatMoney(order.total)}</em>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

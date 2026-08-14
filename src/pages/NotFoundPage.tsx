import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="empty" data-testid="not-found">
      <h1>Page not found</h1>
      <p>That URL doesn’t map to a department or product.</p>
      <Link to="/" className="btn" data-testid="not-found-home">
        Home
      </Link>
    </div>
  );
}

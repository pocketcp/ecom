import { Outlet } from "react-router-dom";
import { Header, Footer } from "./Header";

export function Layout() {
  return (
    <div className="app-shell">
      <a href="#main" className="skip" data-testid="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main" data-testid="main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

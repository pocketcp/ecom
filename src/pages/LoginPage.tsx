import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { DEMO_EMAIL, DEMO_PASSWORD, useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const register = location.pathname === "/register";
  const [email, setEmail] = useState(register ? "" : DEMO_EMAIL);
  const [password, setPassword] = useState(register ? "" : DEMO_PASSWORD);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const result = login(email, password, register ? { firstName, lastName } : undefined);
    if (!result.ok) {
      setError(result.error ?? "Could not sign in");
      return;
    }
    navigate("/account");
  }

  return (
    <form className="auth-panel" data-testid={register ? "register-page" : "login-page"} onSubmit={submit}>
      <h1>{register ? "Create account" : "Sign in"}</h1>
      {!register && (
        <p className="muted">
          Demo: {DEMO_EMAIL} / {DEMO_PASSWORD}
        </p>
      )}
      {register && (
        <div className="split">
          <label>
            First name
            <input data-testid="register-first-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          </label>
          <label>
            Last name
            <input data-testid="register-last-name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
          </label>
        </div>
      )}
      <label>
        Email
        <input
          type="email"
          data-testid="login-email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>
      <label>
        Password
        <input
          type="password"
          data-testid="login-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>
      {error && (
        <p className="field-error" data-testid="login-error">
          {error}
        </p>
      )}
      <button type="submit" className="btn" data-testid="login-submit">
        {register ? "Create account" : "Sign in"}
      </button>
      {register ? (
        <p>
          Have an account? <Link to="/login">Sign in</Link>
        </p>
      ) : (
        <p>
          New here? <Link to="/register" data-testid="go-register">Create account</Link>
        </p>
      )}
    </form>
  );
}

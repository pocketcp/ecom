import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Order, User } from "../types";

const USER_KEY = "lumen-user";
const ORDERS_KEY = "lumen-orders";

type AuthContextValue = {
  user: User | null;
  login: (email: string, password: string, name?: { firstName: string; lastName: string }) => { ok: boolean; error?: string };
  logout: () => void;
  orders: Order[];
  addOrder: (order: Order) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function loadUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? (JSON.parse(raw) as Order[]) : [];
  } catch {
    return [];
  }
}

export const DEMO_EMAIL = "demo@lumen.test";
export const DEMO_PASSWORD = "password123";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(loadUser);
  const [orders, setOrders] = useState<Order[]>(loadOrders);

  useEffect(() => {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  }, [user]);

  useEffect(() => {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }, [orders]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      login: (email, password, name) => {
        if (!email.includes("@") || password.length < 6) {
          return { ok: false, error: "Enter a valid email and a password of at least 6 characters." };
        }
        const firstName = name?.firstName || (email === DEMO_EMAIL ? "Ada" : email.split("@")[0]);
        const lastName = name?.lastName || (email === DEMO_EMAIL ? "Lovelace" : "");
        setUser({ email, firstName, lastName });
        return { ok: true };
      },
      logout: () => setUser(null),
      orders,
      addOrder: (order) => setOrders((prev) => [order, ...prev]),
    }),
    [user, orders],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

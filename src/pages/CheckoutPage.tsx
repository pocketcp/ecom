import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { COUPONS, SHIPPING_METHODS, type ShippingMethod } from "../types";
import {
  computeTotals,
  formatMoney,
  isDeclinedCard,
  luhnValid,
  orderId,
  resolveProduct,
} from "../utils/money";

type Info = {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
};

const emptyInfo: Info = {
  email: "",
  firstName: "",
  lastName: "",
  address: "",
  city: "",
  state: "",
  zip: "",
  country: "United States",
  phone: "",
};

export function CheckoutPage() {
  const { items, clear } = useCart();
  const { user, addOrder } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [info, setInfo] = useState<Info>({
    ...emptyInfo,
    email: user?.email ?? "",
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("standard");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [payError, setPayError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const totals = useMemo(
    () => computeTotals(items, shippingMethod, coupon),
    [items, shippingMethod, coupon],
  );

  if (items.length === 0) {
    return (
      <div className="empty" data-testid="checkout-empty">
        <h1>Nothing to check out</h1>
        <Link to="/products" className="btn">
          Browse products
        </Link>
      </div>
    );
  }

  function field<K extends keyof Info>(key: K, value: string) {
    setInfo((prev) => ({ ...prev, [key]: value }));
  }

  function validateInfo() {
    const next: Record<string, string> = {};
    if (!info.email.includes("@")) next.email = "Enter a valid email.";
    if (!info.firstName.trim()) next.firstName = "First name is required.";
    if (!info.lastName.trim()) next.lastName = "Last name is required.";
    if (!info.address.trim()) next.address = "Address is required.";
    if (!info.city.trim()) next.city = "City is required.";
    if (!info.state.trim()) next.state = "State is required.";
    if (!/^\d{5}(-\d{4})?$/.test(info.zip.trim())) next.zip = "Enter a 5-digit ZIP.";
    if (!info.phone.trim()) next.phone = "Phone is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function validatePayment() {
    if (!cardName.trim()) {
      setPayError("Cardholder name is required.");
      return false;
    }
    const digits = cardNumber.replace(/\s/g, "");
    if (!luhnValid(digits)) {
      setPayError("Enter a valid card number.");
      return false;
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      setPayError("Expiry must be MM/YY.");
      return false;
    }
    if (!/^\d{3,4}$/.test(cvv)) {
      setPayError("CVV must be 3 or 4 digits.");
      return false;
    }
    setPayError("");
    return true;
  }

  function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code || !COUPONS[code]) {
      setCoupon("");
      setCouponMessage("Invalid coupon.");
      return;
    }
    setCoupon(code);
    setCouponMessage(`Applied ${code}.`);
  }

  function placeOrder() {
    if (!validatePayment()) return;
    const digits = cardNumber.replace(/\s/g, "");
    if (isDeclinedCard(digits)) {
      setPayError("Card declined. Use 4242 4242 4242 4242 for a successful charge.");
      return;
    }
    setSubmitting(true);
    const id = orderId();
    addOrder({
      id,
      createdAt: new Date().toISOString(),
      email: info.email,
      items: items.map((item) => {
        const product = resolveProduct(item.productId)!;
        return {
          ...item,
          name: product.name,
          price: product.price,
          image: product.images[0],
        };
      }),
      shipping: {
        firstName: info.firstName,
        lastName: info.lastName,
        address: info.address,
        city: info.city,
        state: info.state,
        zip: info.zip,
        country: info.country,
        phone: info.phone,
      },
      shippingMethod,
      paymentLast4: digits.slice(-4),
      subtotal: totals.subtotal,
      shippingCost: totals.shipping,
      discount: totals.discount,
      tax: totals.tax,
      total: totals.total,
      coupon: coupon || undefined,
    });
    clear();
    navigate(`/order/${id}`, { replace: true });
  }

  return (
    <div className="checkout" data-testid="checkout-page">
      <ol className="steps" data-testid="checkout-steps">
        {["Information", "Shipping", "Payment", "Review"].map((label, i) => (
          <li
            key={label}
            className={step === i + 1 ? "is-active" : step > i + 1 ? "is-done" : ""}
            data-testid={`step-${i + 1}`}
          >
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      <div className="checkout-grid">
        <div>
          {step === 1 && (
            <form
              className="panel"
              data-testid="checkout-info-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (validateInfo()) setStep(2);
              }}
            >
              <h1>Information</h1>
              <Field
                id="checkout-email"
                label="Email"
                type="email"
                value={info.email}
                error={errors.email}
                onChange={(v) => field("email", v)}
              />
              <div className="split">
                <Field
                  id="checkout-first-name"
                  label="First name"
                  value={info.firstName}
                  error={errors.firstName}
                  onChange={(v) => field("firstName", v)}
                />
                <Field
                  id="checkout-last-name"
                  label="Last name"
                  value={info.lastName}
                  error={errors.lastName}
                  onChange={(v) => field("lastName", v)}
                />
              </div>
              <Field
                id="checkout-address"
                label="Address"
                value={info.address}
                error={errors.address}
                onChange={(v) => field("address", v)}
              />
              <div className="split">
                <Field
                  id="checkout-city"
                  label="City"
                  value={info.city}
                  error={errors.city}
                  onChange={(v) => field("city", v)}
                />
                <Field
                  id="checkout-state"
                  label="State"
                  value={info.state}
                  error={errors.state}
                  onChange={(v) => field("state", v)}
                />
              </div>
              <div className="split">
                <Field
                  id="checkout-zip"
                  label="ZIP"
                  value={info.zip}
                  error={errors.zip}
                  onChange={(v) => field("zip", v)}
                />
                <label>
                  Country
                  <select
                    data-testid="checkout-country"
                    value={info.country}
                    onChange={(e) => field("country", e.target.value)}
                  >
                    <option>United States</option>
                    <option>Canada</option>
                    <option>United Kingdom</option>
                  </select>
                </label>
              </div>
              <Field
                id="checkout-phone"
                label="Phone"
                value={info.phone}
                error={errors.phone}
                onChange={(v) => field("phone", v)}
              />
              <button type="submit" className="btn" data-testid="checkout-continue-shipping">
                Continue to shipping
              </button>
            </form>
          )}

          {step === 2 && (
            <form
              className="panel"
              data-testid="checkout-shipping-form"
              onSubmit={(e) => {
                e.preventDefault();
                setStep(3);
              }}
            >
              <h1>Shipping</h1>
              {SHIPPING_METHODS.map((m) => (
                <label key={m.id} className="ship-option">
                  <input
                    type="radio"
                    name="shipping"
                    checked={shippingMethod === m.id}
                    data-testid={`shipping-${m.id}`}
                    onChange={() => setShippingMethod(m.id)}
                  />
                  <span>
                    <strong>{m.label}</strong>
                    <small>{m.detail}</small>
                  </span>
                  <em>
                    {m.id === "standard" && totals.subtotal >= 100 ? "Free" : formatMoney(m.price)}
                  </em>
                </label>
              ))}
              <div className="row-actions">
                <button type="button" className="text-btn" data-testid="checkout-back-info" onClick={() => setStep(1)}>
                  Back
                </button>
                <button type="submit" className="btn" data-testid="checkout-continue-payment">
                  Continue to payment
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form
              className="panel"
              data-testid="checkout-payment-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (validatePayment()) setStep(4);
              }}
            >
              <h1>Payment</h1>
              <p className="muted tiny">
                Test cards: 4242 4242 4242 4242 succeeds · 4000 0000 0000 0002 declines
              </p>
              <Field
                id="checkout-card-name"
                label="Cardholder name"
                value={cardName}
                onChange={setCardName}
              />
              <Field
                id="checkout-card-number"
                label="Card number"
                value={cardNumber}
                onChange={setCardNumber}
              />
              <div className="split">
                <Field id="checkout-expiry" label="Expiry (MM/YY)" value={expiry} onChange={setExpiry} />
                <Field id="checkout-cvv" label="CVV" value={cvv} onChange={setCvv} />
              </div>
              {payError && (
                <p className="field-error" data-testid="payment-error">
                  {payError}
                </p>
              )}
              <div className="coupon-row">
                <input
                  data-testid="coupon-input"
                  placeholder="Coupon code"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                />
                <button type="button" className="btn ghost" data-testid="coupon-apply" onClick={applyCoupon}>
                  Apply
                </button>
              </div>
              {couponMessage && (
                <p
                  className={coupon ? "note ok" : "field-error"}
                  data-testid="coupon-message"
                >
                  {couponMessage}
                </p>
              )}
              <div className="row-actions">
                <button
                  type="button"
                  className="text-btn"
                  data-testid="checkout-back-shipping"
                  onClick={() => setStep(2)}
                >
                  Back
                </button>
                <button type="submit" className="btn" data-testid="checkout-continue-review">
                  Review order
                </button>
              </div>
            </form>
          )}

          {step === 4 && (
            <div className="panel" data-testid="checkout-review">
              <h1>Review</h1>
              <dl className="review-dl">
                <div>
                  <dt>Contact</dt>
                  <dd data-testid="review-email">{info.email}</dd>
                </div>
                <div>
                  <dt>Ship to</dt>
                  <dd data-testid="review-address">
                    {info.firstName} {info.lastName}, {info.address}, {info.city} {info.state} {info.zip}
                  </dd>
                </div>
                <div>
                  <dt>Method</dt>
                  <dd data-testid="review-shipping">{shippingMethod}</dd>
                </div>
                <div>
                  <dt>Payment</dt>
                  <dd data-testid="review-payment">Card ending {cardNumber.replace(/\s/g, "").slice(-4)}</dd>
                </div>
              </dl>
              <div className="row-actions">
                <button type="button" className="text-btn" data-testid="checkout-back-payment" onClick={() => setStep(3)}>
                  Back
                </button>
                <button
                  type="button"
                  className="btn"
                  data-testid="place-order"
                  disabled={submitting}
                  onClick={placeOrder}
                >
                  {submitting ? "Placing order…" : "Place order"}
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="summary" data-testid="checkout-summary">
          <h2>Order summary</h2>
          <ul className="mini-items">
            {items.map((item) => {
              const product = resolveProduct(item.productId);
              if (!product) return null;
              return (
                <li key={product.id + (item.size ?? "") + (item.color ?? "")}>
                  <img src={product.images[0]} alt="" referrerPolicy="no-referrer" />
                  <span>
                    {product.name} × {item.quantity}
                  </span>
                  <em>{formatMoney(product.price * item.quantity)}</em>
                </li>
              );
            })}
          </ul>
          <dl>
            <div>
              <dt>Subtotal</dt>
              <dd data-testid="summary-subtotal">{formatMoney(totals.subtotal)}</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd data-testid="summary-shipping">{formatMoney(totals.shipping)}</dd>
            </div>
            {totals.discount > 0 && (
              <div>
                <dt>Discount</dt>
                <dd data-testid="summary-discount">−{formatMoney(totals.discount)}</dd>
              </div>
            )}
            <div>
              <dt>Tax</dt>
              <dd data-testid="summary-tax">{formatMoney(totals.tax)}</dd>
            </div>
            <div className="total">
              <dt>Total</dt>
              <dd data-testid="summary-total">{formatMoney(totals.total)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
}) {
  return (
    <label>
      {label}
      <input
        id={id}
        data-testid={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
      />
      {error && (
        <span className="field-error" data-testid={`${id}-error`}>
          {error}
        </span>
      )}
    </label>
  );
}

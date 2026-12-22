
import { useSearchParams, Link } from "react-router-dom";
import { CheckCircle2, Package, ShoppingBag } from "lucide-react";
import "./PaymentSuccess.css";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");

  return (
    <div className="payment-page">
      <div className="payment-card">

        <div className="payment-icon success-icon">
          <CheckCircle2 size={55} strokeWidth={1.8} />
        </div>

        <span className="payment-status">
          PAYMENT COMPLETED
        </span>

        <h1>Thank You for Your Order!</h1>

        <p className="payment-description">
          Your payment process has been completed.
          Thank you for shopping with Jaanta Raja Enterprises.
        </p>

        <div className="payment-info">
          <Package size={22} />
          <div>
            <strong>What's next?</strong>
            <p>
              You can track your order and check its latest status
              from your My Orders section.
            </p>
          </div>
        </div>

        {!sessionId && (
          <p className="payment-warning">
            Payment session information is missing.
            Please check your orders.
          </p>
        )}

        <div className="payment-actions">
          <Link to="/my-orders" className="primary-payment-btn">
            <Package size={18} />
            View My Orders
          </Link>

          <Link to="/" className="secondary-payment-btn">
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>
        </div>

        <p className="payment-footer">
          Thank you for choosing JRE!
        </p>

      </div>
    </div>
  );
}

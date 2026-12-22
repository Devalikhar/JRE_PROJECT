
import { useSearchParams, Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();

  const sessionId = searchParams.get("session_id");

  return (
    <div className="payment-result">
      <div className="payment-result-card">

        <CheckCircle
          size={70}
          color="green"
        />

        <h1>Thank You for Your Order!</h1>

        <p>
          Your Stripe Checkout process has completed.
        </p>

        {sessionId ? (
          <p>
            Your payment is being confirmed.
            Please check My Orders for the latest payment status.
          </p>
        ) : (
          <p>
            Payment session information is missing.
            Please check your orders.
          </p>
        )}

        <Link to="/my-orders">
          View My Orders
        </Link>

        <br />

        <Link to="/">
          Continue Shopping
        </Link>

      </div>
    </div>
  );
}

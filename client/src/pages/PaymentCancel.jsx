
import { Link } from "react-router-dom";
import { XCircle } from "lucide-react";

export default function PaymentCancel() {
  return (
    <div className="payment-result">
      <div className="payment-result-card">

        <XCircle size={70} color="red" />

        <h1>Payment Cancelled</h1>

        <p>
          Your payment was not completed.
          You can return to checkout and try again.
        </p>

        <Link to="/checkout">
          Return to Checkout
        </Link>

        <br />

        <Link to="/">
          Continue Shopping
        </Link>

      </div>
    </div>
  );
}

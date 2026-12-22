
import { useSearchParams, Link } from "react-router-dom";
import {
  CheckCircle2,
  Package,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Truck
} from "lucide-react";

import "./PaymentSuccess.css";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");

  return (
    <div className="jre-success-page">

      <div className="success-container">

        {/* Success Header */}
        <div className="success-header">

          <div className="success-check">
            <CheckCircle2 size={48} />
          </div>

          <span className="success-label">
            ORDER CONFIRMATION
          </span>

          <h1>
            Your Order Has Been Placed!
          </h1>

          <p>
            Thank you for shopping with Jaanta Raja Enterprises.
            We're getting your order ready.
          </p>

        </div>

        {/* Order Confirmation */}
        <div className="success-main-card">

          <div className="success-message">
            <div className="success-message-icon">
              <ShieldCheck size={24} />
            </div>

            <div>
              <h3>Payment process completed</h3>
              <p>
                Your payment session has returned successfully.
                Check My Orders for the latest confirmed payment status.
              </p>
            </div>
          </div>

          {sessionId && (
            <div className="session-details">
              <span>Payment session reference</span>
              <strong>{sessionId}</strong>
            </div>
          )}

          {!sessionId && (
            <p className="session-warning">
              Payment session reference is unavailable.
              Please check your orders.
            </p>
          )}

          <div className="success-divider"></div>

          <h3 className="next-heading">
            What's next?
          </h3>

          <div className="next-steps">

            <div className="next-step">
              <div className="next-icon">
                <Package size={22} />
              </div>
              <div>
                <strong>Order Processing</strong>
                <p>
                  Your order details are available in My Orders.
                </p>
              </div>
            </div>

            <div className="next-step">
              <div className="next-icon">
                <Truck size={22} />
              </div>
              <div>
                <strong>Track Your Order</strong>
                <p>
                  Follow your order status as it progresses.
                </p>
              </div>
            </div>

          </div>

          <div className="success-buttons">

            <Link
              to="/my-orders"
              className="track-order-btn"
            >
              View My Orders
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/"
              className="continue-shopping-btn"
            >
              <ShoppingBag size={18} />
              Continue Shopping
            </Link>

          </div>

        </div>

        <div className="success-footer">
          <ShieldCheck size={17} />
          <span>Thank you for choosing JRE. We appreciate your trust!</span>
        </div>

      </div>

    </div>
  );
}

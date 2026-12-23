
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

export default function PaymentCancel() {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState(
    "Cancelling your payment session..."
  );

  useEffect(() => {
    const cancelSession = async () => {
      try {
        const orderId = searchParams.get("orderId");
        const token = localStorage.getItem("token");

        if (!orderId) {
          setMessage("Payment was not completed.");
          return;
        }

        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/payments/cancel-checkout-session`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ orderId })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        setMessage(
          "Your checkout session was cancelled successfully."
        );

      } catch (error) {
        console.error("PAYMENT CANCELLATION ERROR:", error);
        setMessage(
          "Payment was not completed. Please check your orders before trying again."
        );
      }
    };

    cancelSession();
  }, [searchParams]);

  return (
    <div className="payment-result">
      <h1>Payment Cancelled</h1>

      <p>{message}</p>

      <Link to="/checkout">
        Try Again
      </Link>

      <Link to="/products">
        Continue Shopping
      </Link>
    </div>
  );
}

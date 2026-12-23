import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import "./PaymentCancel.css";

export default function PaymentCancel() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [loading, setLoading] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [message, setMessage] = useState("");

  const handleCancel = async () => {
    try {
      setLoading(true);
      setMessage("");

      const token = localStorage.getItem("token");

      if (!orderId || !token) {
        throw new Error("Order ID or login token is missing.");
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
        throw new Error(data.message || "Cancellation failed.");
      }

      setCancelled(true);
      setMessage("Your payment has been cancelled successfully.");

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };


const handleResumePayment = async () => {
  try {
    setLoading(true);
    setMessage("");

    const token = localStorage.getItem("token");

    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/payments/resume-checkout-session`,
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
      throw new Error(
        data.message || "Unable to reopen payment."
      );
    }

    window.location.assign(data.checkoutUrl);

  } catch (error) {
    setMessage(error.message);
    setLoading(false);
  }
};


  return (
    <div className="payment-result">

      {cancelled ? (
        <>
          <h1>Payment Cancelled</h1>
          <p>{message}</p>

          <Link to="/products">
            Continue Shopping
          </Link>
        </>
      ) : (
            <>
          <h1>Do You Want to Cancel Payment?</h1>

          <p>
            Your payment is not completed yet.
            Are you sure you want to cancel this order?
          </p>

          <button
          type="button"
            onClick={handleCancel}
            disabled={loading || !orderId}
          >
            {loading ? "Cancelling..." : "Yes, Cancel Payment"}
          </button>

         <button
         type="button"
            onClick={handleResumePayment}
            disabled={loading || !orderId}
          >
          {loading ? "Opening Checkout..." : "No, Go Back"}
          </button>

          {message && <p>{message}</p>}
        </>
      )}
    </div>
  );
}

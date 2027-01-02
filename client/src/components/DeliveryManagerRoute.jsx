
import { Navigate } from "react-router-dom";

export default function DeliveryManagerRoute({ children }) {
  const token = localStorage.getItem("token");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }


    console.log("DELIVERY ROUTE CHECK:", {
    tokenExists: !!token,
    role: user?.role,
    path: window.location.pathname
  });
  
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "deliveryManager") {
    return <Navigate to="/" replace />;
  }

  return children;
}

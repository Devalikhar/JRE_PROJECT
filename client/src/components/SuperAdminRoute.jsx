import { Navigate } from "react-router-dom";

export default function SuperAdminRoute({ children }) {
  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  if (!user || user.role !== "superadmin") {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

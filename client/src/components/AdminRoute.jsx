import { Navigate } from "react-router-dom";

export default function AdminRoute({ children }) {
    const token = localStorage.getItem("token");

    const user = JSON.parse(
        localStorage.getItem("user") || "{}"
    );

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    if (!["admin", "superadmin"].includes(user.role)) {
        return <Navigate to="/" replace />;
    }

    return children;
}
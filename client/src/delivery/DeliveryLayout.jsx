import { useState } from "react";
import { Outlet } from "react-router-dom";
import DeliverySidebar from "./DeliverySidebar";
import "./DeliveryLayout.css";

export default function DeliveryLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div
      className={`admin-layout delivery-layout ${
        collapsed ? "sidebar-collapsed" : ""
      }`}
    >
      <DeliverySidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
      />

      <div className="admin-main">
        <header className="delivery-mobile-header">
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            ☰
          </button>

          <h3>JRE Delivery</h3>
        </header>

        <main className="admin-content delivery-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}


import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  UserRound,
  LogOut,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

export default function DeliverySidebar({
  open,
  onClose,
  collapsed,
  onToggleCollapse,
}) {
  const navigate = useNavigate();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/delivery",
      icon: LayoutDashboard,
      end: true,
    },
    {
      name: "Order Management",
      path: "/delivery/orders",
      icon: ShoppingBag,
    },
    {
      name: "Profile",
      path: "/delivery/profile",
      icon: UserRound,
    },
  ];

  return (
    <>
      {open && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}

      <aside
        className={`admin-sidebar
          ${open ? "sidebar-open" : ""}
          ${collapsed ? "sidebar-collapsed" : ""}
        `}
      >
        <div className="sidebar-brand">
          <div className="sidebar-brand-text">
            <h2>JRE Delivery</h2>
            <span>Delivery Management</span>
          </div>

          <button
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: "white",
            }}
            className="sidebar-toggle"
            onClick={onToggleCollapse}
            title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            aria-label={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen size={20} />
            ) : (
              <PanelLeftClose size={20} />
            )}
          </button>

          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close Sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <nav className="sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={onClose}
                title={collapsed ? item.name : ""}
                className={({ isActive }) =>
                  isActive ? "sidebar-link active" : "sidebar-link"
                }
              >
                <Icon size={19} />
                <span className="menu-label">{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button
            className="sidebar-link logout-link"
            title={collapsed ? "Logout" : ""}
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              navigate("/login", { replace: true });
            }}
          >
            <LogOut size={19} />
            <span className="menu-label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}


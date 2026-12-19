
// import { NavLink } from "react-router-dom";
// import {
//   LayoutDashboard,
//   PackagePlus,
//   Package,
//   ShoppingBag,
//   Users,
//   LogOut,
//   Store,
//   X,
//   ShieldCheck,
//   Menu
// } from "lucide-react";
// import { useState } from "react";


// export default function Sidebar({ open, onClose }) {
//   const user = JSON.parse(localStorage.getItem("user") || "null");

//   const isSuperAdmin = user?.role === "superadmin";

//   const menuItems = [
//     { name: "Dashboard", path: "/admin", icon: LayoutDashboard, end: true },
//     { name: "Add Products", path: "/admin/add-product", icon: PackagePlus },
//     { name: "Manage Products", path: "/admin/products", icon: Package },
//     { name: "Orders", path: "/admin/orders", icon: ShoppingBag },

//     ...(isSuperAdmin
//       ? [{ name: "Users", path: "/admin/users", icon: Users }]
//       : [])
//   ];


//   const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

//   return (
//     <>
    
//       {open && (
//         <div className="sidebar-overlay" onClick={onClose}></div>
//       )}

//       <aside className={`admin-sidebar ${open ? "sidebar-open" : ""}`}>
//         <div className="sidebar-brand">
//           <div className="brand-icon">
//             <Store size={23} />
//           </div>
//           <div>
          
//             <h2>JRE Admin</h2>
//             <span>Management Panel</span>
//           </div>
//           <button className="sidebar-close" onClick={onClose}>
//             <X size={20} />
//           </button>
//         </div>

//         <div className="sidebar-label">MAIN MENU</div>

//         <nav className="sidebar-menu">
//           {menuItems.map((item) => {
//             const Icon = item.icon;

//             return (
//               <NavLink
//                 key={item.path}
//                 to={item.path}
//                 end={item.end}
//                 onClick={onClose}
//                 className={({ isActive }) =>
//                   isActive ? "sidebar-link active" : "sidebar-link"
//                 }
//               >
//                 <Icon size={19} />
//                 <span>{item.name}</span>
//               </NavLink>
//             );
//           })}


//            {/* Only Super Admin can see this link */}
//           {isSuperAdmin && (
//             <NavLink
//               to="/admin/manage-admins"
//               onClick={onClose}
//               className={({ isActive }) =>
//                 isActive ? "sidebar-link active" : "sidebar-link"
//               }
//             >
//               <ShieldCheck size={19} />
//               <span>Admin Management</span>
//             </NavLink>
//           )}
//         </nav>

//         <div className="sidebar-bottom">
//           <button
//             className="sidebar-link logout-link"
//             onClick={() => {
//               localStorage.removeItem("token");
//               localStorage.removeItem("user");
//               window.location.href = "/login";
//             }}
//           >
//             <LogOut size={19} />
//             <span>Logout</span>
//           </button>
//         </div>
//       </aside>
//     </>
//   );
// }



import { NavLink,useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  PackagePlus,
  Package,
  ShoppingBag,
  Users,
  LogOut,
  Store,
  X,
  ShieldCheck,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";



export default function Sidebar({ open, onClose,collapsed, onToggleCollapse }) {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const isSuperAdmin = user?.role === "superadmin";
  const navigate = useNavigate();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
      end: true
    },
    {
      name: "Add Products",
      path: "/admin/add-product",
      icon: PackagePlus
    },
    {
      name: "Manage Products",
      path: "/admin/products",
      icon: Package
    },
    {
      name: "Orders",
      path: "/admin/orders",
      icon: ShoppingBag
    },
    ...(isSuperAdmin
      ? [
          {
            name: "Users",
            path: "/admin/users",
            icon: Users
          }
        ]
      : [])
  ];

  return (
    <>
      {open && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
        />
      )}

      <aside
        className={`admin-sidebar
          ${open ? "sidebar-open" : ""}
          ${collapsed ? "sidebar-collapsed" : ""}
        `}
      >
        {/* Sidebar Header */}
        <div className="sidebar-brand">

          {/* <div className="brand-icon">
            <Store size={23} />
          </div> */}

          <div className="sidebar-brand-text">
            <h2>JRE Admin</h2>
            <span>Management Panel</span>
          </div>

          {/* Desktop Collapse Button */}
          <button
          style={{background: "transparent", border: "none", cursor: "pointer", color:"white",}}
            className="sidebar-toggle"
            onClick={onToggleCollapse}
            title={
              collapsed
                ? "Expand Sidebar"
                : "Collapse Sidebar"
            }
            aria-label={
              collapsed
                ? "Expand Sidebar"
                : "Collapse Sidebar"
            }
          >
            {/* <Menu size={20} /> */}
              {collapsed ? (
              <PanelLeftOpen size={20} />
              ) : (
            <PanelLeftClose size={20} />
            )}
          </button>

          {/* Mobile Close Button */}
          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close Sidebar"
          >
            <X size={20} />
          </button>

        </div>

        {/* Menu Label */}
        <div className="sidebar-label">
          MAIN MENU
        </div>

        {/* Navigation */}
        <nav className="sidebar-menu">

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={onClose}
                title={
                  collapsed
                    ? item.name
                    : ""
                }
                className={({ isActive }) =>
                  isActive
                    ? "sidebar-link active"
                    : "sidebar-link"
                }
              >
                <Icon size={19} />

                <span className="menu-label">
                  {item.name}
                </span>
              </NavLink>
            );
          })}

          {/* Super Admin Only */}
          {isSuperAdmin && (
            <NavLink
              to="/admin/manage-admins"
              onClick={onClose}
              title={
                collapsed
                  ? "Admin Management"
                  : ""
              }
              className={({ isActive }) =>
                isActive
                  ? "sidebar-link active"
                  : "sidebar-link"
              }
            >
              <ShieldCheck size={19} />

              <span className="menu-label">
                Admin Management
              </span>
            </NavLink>
          )}

        </nav>

        {/* Sidebar Bottom */}
        <div className="sidebar-bottom">

          <button
            className="sidebar-link logout-link"
            title={
              collapsed ? "Logout" : ""
            }
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              navigate("/login", { replace: true });
            }}
          >
            <LogOut size={19} />

            <span className="menu-label">
              Logout
            </span>
          </button>

        </div>

      </aside>
    </>
  );
}

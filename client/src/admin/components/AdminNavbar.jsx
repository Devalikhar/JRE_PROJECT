
import { Menu, Bell, Search } from "lucide-react";

export default function AdminNavbar({ onMenuClick }) {
  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    user = {};
  }

  return (
    <header className="admin-navbar">
      <div className="navbar-left">
        <button className="menu-toggle" onClick={onMenuClick}>
          <Menu size={23} />
        </button>

      
      </div>

      {/* <div className="navbar-right">
       
        <div className="admin-profile">
          <div className="profile-avatar">
            {(user.name || user.email || "A")[0].toUpperCase()}
          </div>

          <div className="profile-details">
            <strong>{user.name || "Administrator"}</strong>
            <span>{user.role}</span>
          </div>
        </div>
      </div> */}
    </header>
  );
}

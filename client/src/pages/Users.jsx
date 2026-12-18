import { useState, useEffect } from "react";
import {
  Search,
  UserRound,
  Users as UsersIcon,
  UserCheck,
  UserX,
  ShieldCheck,
  Eye,
  Ban,
  Trash2,
  RefreshCw
} from "lucide-react";

import "./Users.css";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);

  const token = localStorage.getItem("token");

  // Fetch users from backend
  const fetchUsers = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "https://jre-project.onrender.com/api/users",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch users");
      }

      setUsers(Array.isArray(data) ? data : data.users || []);

    } catch (error) {
      console.error("Fetch users error:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Search and filter
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      `${user.name} ${user.email} ${user.phone || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesRole =
      roleFilter === "all" || user.role === roleFilter;

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "blocked"
        ? user.isBlocked
        : !user.isBlocked);

    return matchesSearch && matchesRole && matchesStatus;
  });

  // Statistics
  const totalUsers = users.length;

  const activeUsers = users.filter(
    (user) => !user.isBlocked && user.role === "user"
  ).length;

  const blockedUsers = users.filter(
    (user) => user.isBlocked
  ).length;

  // const admins = users.filter(
  //   (user) => user.role === "admin"
  // ).length;

  const admins = users.filter(
  (user) => user.role === "admin" || user.role === "superadmin"
  ).length;
  // Block / Unblock user
  const toggleBlock = async (user) => {
    const action = user.isBlocked ? "unblock" : "block";

    if (!window.confirm(`Are you sure you want to ${action} this user?`)) {
      return;
    }

    try {
      const response = await fetch(
        `https://jre-project.onrender.com/api/users/${user._id}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Action failed");
      }

      fetchUsers();
    } catch (error) {
      alert(error.message);
    }
  };

  // Delete user
  const deleteUser = async (user) => {
    if (!window.confirm(`Delete ${user.name}'s account permanently?`)) {
      return;
    }

    try {
      const response = await fetch(
        `https://jre-project.onrender.com/api/users/${user._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      fetchUsers();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="users-page">

      {/* Heading */}
      <div className="page-heading">
        <div>
          <h1>User Management</h1>
          <p>Manage registered customers and their accounts.</p>
        </div>

        <button className="refresh-btn" onClick={fetchUsers}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="user-stats">

        <div className="user-stat-card">
          <div className="user-stat-icon blue">
            <UsersIcon />
          </div>
          <div>
            <h3>{totalUsers}</h3>
            <p>Total Users</p>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon green">
            <UserCheck />
          </div>
          <div>
            <h3>{activeUsers}</h3>
            <p>Active Users</p>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon orange">
            <UserX />
          </div>
          <div>
            <h3>{blockedUsers}</h3>
            <p>Blocked Users</p>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon purple">
            <ShieldCheck />
          </div>
          <div>
            <h3>{admins}</h3>
            <p>Administrators</p>
          </div>
        </div>

      </div>

      {/* Users Table */}
      <section className="admin-panel">

        <div className="users-toolbar">
          <div>
            <h2>Registered Users</h2>
            <p>{filteredUsers.length} users found</p>
          </div>

          <div className="users-filters">

            <div className="navbar-search">
              <Search size={18} />
              <input
                placeholder="Search name, email, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="user">Customers</option>
              <option value="admin">Admins</option>
              <option value="superadmin">Super Admins</option>

            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="blocked">Blocked</option>
            </select>

          </div>
        </div>

        <div className="table-wrapper">
          <table className="admin-table">

            <thead>
              <tr>
                <th>Customer</th>
                <th>Email Address</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Account Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="6">Loading users...</td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6">No users found.</td>
                </tr>
              ) : (
                filteredUsers.map((user) => (

                  <tr key={user._id}>

                    <td>
                      <div className="customer-cell">
                        <div className="customer-avatar">
                          <UserRound size={18} />
                        </div>
                        <strong>{user.name}</strong>
                      </div>
                    </td>

                    <td>{user.email}</td>
                    <td>{user.phone || "—"}</td>

                    <td>
                      <span className={`role-badge ${user.role}`}>
                      {user.role === "superadmin"
                      ? "Super Admin"
                      : user.role === "admin"
                      ? "Admin"
                      : "Customer"}
                      </span>
                    </td>

                    <td>
                      <span className={`account-badge ${user.isBlocked ? "blocked" : "active"}`}>
                        {user.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </td>

                    <td>
                      <div className="user-actions">

                        <button
                          className="view-action"
                          title="View details"
                          onClick={() => setSelectedUser(user)}
                        >
                          <Eye size={17} />
                        </button>

                        {user.role !== "user" && (
                          <>
                            <button
                              className="block-action"
                              title={user.isBlocked ? "Unblock user" : "Block user"}
                              onClick={() => toggleBlock(user)}
                            >
                              <Ban size={17} />
                            </button>

                            <button
                              className="delete-action"
                              title="Delete user"
                              onClick={() => deleteUser(user)}
                            >
                              <Trash2 size={17} />
                            </button>
                          </>
                        )}

                      </div>
                    </td>

                  </tr>

                ))
              )}

            </tbody>
          </table>
        </div>

      </section>

      {/* User Details Modal */}
      {selectedUser && (
        <div className="user-modal-overlay">
          <div className="user-modal">

            <div className="modal-heading">
              <h2>Customer Details</h2>
              <button onClick={() => setSelectedUser(null)}>✕</button>
            </div>

            <div className="modal-user-avatar">
              <UserRound size={32} />
            </div>

            <h3>{selectedUser.name}</h3>

            <div className="user-detail-list">
              <p><strong>Email:</strong> {selectedUser.email}</p>
              <p><strong>Phone:</strong> {selectedUser.phone || "Not available"}</p>
              <p>
              <strong>Role:</strong>{" "}
              {selectedUser.role === "superadmin"
              ? "Super Admin"
              : selectedUser.role === "admin"
              ? "Admin"
              : "Customer"}
              </p>
              <p><strong>Status:</strong> {selectedUser.isBlocked ? "Blocked" : "Active"}</p>
              <p>
                <strong>Joined:</strong>{" "}
                {selectedUser.createdAt
                  ? new Date(selectedUser.createdAt).toLocaleDateString()
                  : "Not available"}
              </p>
            </div>

            <button
              className="modal-close-btn"
              onClick={() => setSelectedUser(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

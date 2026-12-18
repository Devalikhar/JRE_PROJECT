
import { useState, useEffect } from "react";
import "./AdminManagement.css";

const API = "http//https://jre-project.onrender.com/api/admins";

const roles = [
  { value: "product_manager", label: "Product Manager" },
  { value: "order_manager", label: "Order Manager" },
  { value: "support_admin", label: "Support Admin" },
  { value: "finance_manager", label: "Finance Manager" },
  { value: "marketing_manager", label: "Marketing Manager" }
];

export default function AdminManagement() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "product_manager"
  });

  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };

  // Fetch all admins
  const fetchAdmins = async () => {
    try {
      setLoading(true);

      const response = await fetch(API, {
        headers
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setAdmins(data.admins);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Create new admin
  const handleCreateAdmin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(API, {
        method: "POST",
        headers,
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setTemporaryPassword(data.temporaryPassword);
      setMessage("Admin created successfully!");

      setForm({
        name: "",
        email: "",
        phone: "",
        role: "product_manager"
      });

      setShowForm(false);

      await fetchAdmins();

    } catch (error) {
      setMessage(error.message);
    }
  };

  // Change admin role
  const handleRoleChange = async (id, role) => {
    try {
      const response = await fetch(`${API}/${id}/role`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ role })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      await fetchAdmins();
      setMessage("Role updated successfully!");

    } catch (error) {
      setMessage(error.message);
    }
  };

  // Activate or deactivate admin
  const handleStatusChange = async (admin) => {
    try {
      const response = await fetch(
        `${API}/${admin._id}/status`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({
            isActive: !admin.isActive
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      await fetchAdmins();

    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="admin-management">

      <div className="admin-header">
        <div>
          <h2>Admin Management</h2>
          <p>Manage your JRE website administrators.</p>
        </div>

        <button onClick={() => setShowForm(!showForm)}>
          + Add New Admin
        </button>
      </div>

      {message && (
        <p className="admin-message">{message}</p>
      )}

      {/* Temporary password shown only once */}
      {temporaryPassword && (
        <div className="temporary-password">
          <h3>Admin Created Successfully</h3>
          <p>Share this temporary password securely.</p>

          <strong>{temporaryPassword}</strong>

          <button
            onClick={() => {
              navigator.clipboard.writeText(temporaryPassword);
            }}
          >
            Copy Password
          </button>

          <button
            onClick={() => setTemporaryPassword("")}
          >
            Close
          </button>
        </div>
      )}

      {/* Create Admin Form */}
      {showForm && (
        <form
          className="admin-form"
          onSubmit={handleCreateAdmin}
        >
          <h3>Create New Admin</h3>

          <input
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            name="email"
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            name="phone"
            placeholder="Phone Number"
            value={form.phone}
            onChange={handleChange}
            pattern="[6-9][0-9]{9}"
            required
          />

          <select
            name="role"
            value={form.role}
            onChange={handleChange}
          >
            {roles.map((role) => (
              <option
                key={role.value}
                value={role.value}
              >
                {role.label}
              </option>
            ))}
          </select>

          <button type="submit">
            Create Admin
          </button>
        </form>
      )}

      {/* Admin Table */}
      <div className="admin-table-container">

        {loading ? (
          <p>Loading admins...</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {admins.map((admin) => (
                <tr key={admin._id}>
                  <td>{admin.name}</td>

                  <td>{admin.email}</td>

                  <td>
                    {admin.role === "super_admin" ? (
                      "Super Admin"
                    ) : (
                      <select
                        value={admin.role}
                        onChange={(e) =>
                          handleRoleChange(
                            admin._id,
                            e.target.value
                          )
                        }
                      >
                        {roles.map((role) => (
                          <option
                            key={role.value}
                            value={role.value}
                          >
                            {role.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>

                  <td>
                    <span className={
                      admin.isActive
                        ? "active-status"
                        : "inactive-status"
                    }>
                      {admin.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    {admin.role !== "super_admin" && (
                      <button
                        onClick={() =>
                          handleStatusChange(admin)
                        }
                      >
                        {admin.isActive
                          ? "Deactivate"
                          : "Activate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

      </div>
    </div>
  );
}


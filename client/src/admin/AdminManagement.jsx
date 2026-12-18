import { useEffect, useState } from "react";
import "./AdminManagement.css";

const API_URL = "https://jre-project.onrender.com/api/users";

export default function AdminManagement() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "application/json"
  });

  // Fetch all admins
  const fetchAdmins = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/admins`, {
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch admins");
      }

      setAdmins(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Create admin
  const handleCreateAdmin = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setMessage("");
      setError("");

      const response = await fetch(`${API_URL}/create-admin`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create admin");
      }

      setMessage(data.message);
      setForm({ name: "", email: "", phone: "" });

      await fetchAdmins();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Block or unblock admin
  const handleStatus = async (admin) => {
    const action = admin.isActive === false ? "unblock" : "block";

    if (!window.confirm(`Are you sure you want to ${action} this admin?`)) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/${admin._id}/${action}`,
        {
          method: "PATCH",
          headers: getHeaders()
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Failed to ${action} admin`);
      }

      setMessage(data.message);
      await fetchAdmins();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete admin
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this admin account?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete admin");
      }

      setMessage(data.message);
      await fetchAdmins();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-management">

      <div className="admin-management-header">
        <div>
          <h2>Admin Management</h2>
          <p>Manage administrator accounts and permissions.</p>
        </div>
      </div>

      {message && <div className="success-message">{message}</div>}
      {error && <div className="error-message">{error}</div>}

      {/* Create Admin Form */}
      <div className="admin-management-content">
        <h3>Create New Admin</h3>

        <form onSubmit={handleCreateAdmin}>
          <input
            type="text"
            name="name"
            placeholder="Admin Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Admin Email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            type="tel"
            name="phone"
            placeholder="10-digit Mobile Number"
            value={form.phone}
            onChange={handleChange}
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            required
          />

          <button type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create Admin"}
          </button>
        </form>

        <p>
          A temporary password will be generated and sent to the admin's email.
        </p>
      </div>

      {/* Admin List */}
      <div className="admin-management-content">
        <h3>Admin Accounts ({admins.length})</h3>

        {loading ? (
          <p>Loading admins...</p>
        ) : admins.length === 0 ? (
          <p>No admin accounts found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {admins.map((admin) => (
                  <tr key={admin._id}>
                    <td>{admin.name}</td>
                    <td>{admin.email}</td>
                    <td>{admin.phone}</td>

                    <td>
                      {admin.isActive === false ? "Blocked" : "Active"}
                    </td>

                    <td>
                      <button
                        type="button"
                        onClick={() => handleStatus(admin)}
                      >
                        {admin.isActive === false ? "Unblock" : "Block"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(admin._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

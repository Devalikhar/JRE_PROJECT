import { useEffect, useState } from "react";
import { UserPlus, ShieldCheck, RefreshCw } from "lucide-react";
import "./ManageAdmins.css";

export default function ManageAdmins() {
    const token = localStorage.getItem("token");

    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
    });

    const fetchAdmins = async () => {
        try {
            setLoading(true);

            const response = await fetch(
                "https://jre-project.onrender.com/api/users/admins",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch admins");
            }

        setAdmins(Array.isArray(data) ? data : []);
            } catch (error) {
                setMessage(error.message);
            } finally {
                setLoading(false);
            }
        };

    useEffect(() => {
        fetchAdmins();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            const response = await fetch(
                "https://jre-project.onrender.com/api/users/create-admin",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(form)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setMessage("Admin created successfully!");

            setForm({
                name: "",
                email: "",
                phone: "",
            });

            setShowForm(false);
            await fetchAdmins();

        } catch (error) {
            setMessage(error.message);
        }
    };

    return (
        <div className="manage-admins">

            <div className="manage-admins-header">
                <div>
                    <h2>Manage Admins</h2>
                    <p>Create and manage JRE administrator accounts.</p>
                </div>

                <button
                    className="add-admin-btn"
                    onClick={() => setShowForm(!showForm)}
                >
                    <UserPlus size={17} />
                    Add Admin
                </button>
            </div>

            {message && (
                <div className="admin-message">
                    {message}
                </div>
            )}

            {showForm && (
                <form
                    className="create-admin-form"
                    onSubmit={handleSubmit}
                >
                    <h3>Create New Admin</h3>

                    <div className="admin-form-grid">

                        <input
                            name="name"
                            placeholder="Full Name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />

                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />

                        <input
                            name="phone"
                            placeholder="Mobile Number"
                            value={form.phone}
                            onChange={handleChange}
                            maxLength={10}
                            required
                        />

                        
                    </div>

                    <div className="admin-form-actions">
                        <button type="submit">
                            Create Admin
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowForm(false)}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <div className="admins-table-container">

                <div className="admins-table-heading">
                    <h3>
                        <ShieldCheck size={19} />
                        Existing Admins
                    </h3>

                    <button onClick={fetchAdmins}>
                        <RefreshCw size={15} />
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <p className="admins-loading">Loading admins...</p>
                ) : admins.length === 0 ? (
                    <p className="admins-loading">
                        No admin accounts found.
                    </p>
                ) : (
                    <div className="table-scroll">
                        <table className="admins-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Role</th>
                                    <th>Created</th>
                                </tr>
                            </thead>

                            <tbody>
                                {admins.map((admin) => (
                                    <tr key={admin._id}>
                                        <td>{admin.name}</td>
                                        <td>{admin.email}</td>
                                        <td>{admin.phone}</td>
                                        <td>
                                            <span className="admin-role-badge">
                                                Admin
                                            </span>
                                        </td>
                                        <td>
                                            {admin.createdAt
                                                ? new Date(
                                                    admin.createdAt
                                                ).toLocaleDateString()
                                                : "-"}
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

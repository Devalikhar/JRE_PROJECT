import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  UserRound,
  Package,
  Heart,
  LogOut,
  ChevronRight,
  Edit2,
  Save,
  X,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import "./Profile.css";

export default function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
  });

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Fetch logged-in user's profile
  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/auth/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch profile");
        }

        setUser(data.user);

        setFormData({
          name: data.user.name || "",
          phone: data.user.phone || "",
        });

        localStorage.setItem("user", JSON.stringify(data.user));

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Update profile
  const handleSave = async () => {
    setMessage("");
    setError("");

    if (!formData.name.trim()) {
      setError("Name is required");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      setError("Enter a valid 10-digit mobile number");
      return;
    }

    const token = localStorage.getItem("token");

    try {
      setSaving(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/profile`,

        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      setUser(data.user);
      localStorage.setItem("user", JSON.stringify(data.user));

      window.dispatchEvent(new Event("jre-auth-update"));

      setEditing(false);
      setMessage("Profile updated successfully!");

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    window.dispatchEvent(new Event("jre-auth-update"));

    navigate("/login");
  };

  if (loading) {
    return <div className="profile-loading">Loading profile...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="profile-page">
      <div className="profile-container">

        {/* Breadcrumb */}
        <div className="profile-breadcrumb">
          {/* <span>Home</span> */}
                <span onClick={() => navigate("/")}>Home</span>

          <ChevronRight size={15} />
          <span>My Account</span>
        </div>

        <div className="profile-layout">

          {/* LEFT SIDEBAR */}
          <aside className="profile-sidebar">

            <div className="profile-user-card">
              <div className="profile-avatar">
                <UserRound size={30} />
              </div>

              <div>
                <p>Hello,</p>
                <h3>{user.name}</h3>
              </div>
            </div>

            <div className="profile-menu">

              <div className="profile-menu-heading">
                ACCOUNT SETTINGS
              </div>

              <div className="profile-menu-active">
                <UserRound size={19} />
                <span>My Profile</span>
              </div>

              <Link to="/my-orders" className="profile-menu-item">
                <Package size={19} />
                <span>My Orders</span>
                <ChevronRight size={16} />
              </Link>

              <Link to="/wishlist" className="profile-menu-item">
                <Heart size={19} />
                <span>My Wishlist</span>
                <ChevronRight size={16} />
              </Link>

              <div className="profile-menu-heading profile-logout-heading">
                ACCOUNT
              </div>

              <button
                className="profile-menu-item profile-logout"
                onClick={handleLogout}
              >
                <LogOut size={19} />
                <span>Logout</span>
              </button>

            </div>
          </aside>

          {/* RIGHT CONTENT */}
          <main className="profile-content">

            <div className="profile-content-header">
              <div>
                <h2>My Profile</h2>
                <p>Manage your personal information</p>
              </div>

              {!editing && (
                <button
                  className="profile-edit-btn"
                  onClick={() => {
                    setMessage("");
                    setError("");
                    setEditing(true);
                  }}
                >
                  <Edit2 size={16} />
                  Edit Profile
                </button>
              )}
            </div>

            {message && (
              <div className="profile-success">{message}</div>
            )}

            {error && (
              <div className="profile-error">{error}</div>
            )}

            <div className="profile-details-card">

              <div className="profile-section-title">
                <h3>Personal Information</h3>
                <ShieldCheck size={20} />
              </div>

              <div className="profile-field">
                <label>Full Name</label>

                <div className="profile-input-wrapper">
                  <UserRound size={19} />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!editing}
                  />
                </div>
              </div>

              <div className="profile-field">
                <label>Email Address</label>

                <div className="profile-input-wrapper">
                  <Mail size={19} />
                  <input
                    type="email"
                    value={user.email || ""}
                    disabled
                  />
                </div>

                <small>Email address cannot be changed here.</small>
              </div>

              <div className="profile-field">
                <label>Mobile Number</label>

                <div className="profile-input-wrapper">
                  <Phone size={19} />
                  <input
                    type="tel"
                    name="phone"
                    maxLength={10}
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!editing}
                  />
                </div>
              </div>

              {editing && (
                <div className="profile-form-actions">

                  <button
                    className="profile-cancel-btn"
                    onClick={() => {
                      setFormData({
                        name: user.name || "",
                        phone: user.phone || "",
                      });
                      setEditing(false);
                      setError("");
                    }}
                  >
                    <X size={17} />
                    Cancel
                  </button>

                  <button
                    className="profile-save-btn"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    <Save size={17} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                </div>
              )}

            </div>

            <div className="profile-bottom-note">
              Your personal information is securely managed by JRE.
            </div>

          </main>
        </div>
      </div>
    </div>
  );
}

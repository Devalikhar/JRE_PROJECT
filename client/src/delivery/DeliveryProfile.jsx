
import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  Building2,
  MapPin,
  CalendarDays,
  Hash,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import "./DeliveryProfile.css";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export default function DeliveryProfile() {
  const [manager, setManager] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/api/delivery/my-profile`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch profile");
      }

      setManager(data.manager);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="delivery-profile-page">
        <div className="profile-loading">
          <RefreshCw className="loading-icon" size={25} />
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="delivery-profile-page">
        <div className="profile-error">
          <AlertCircle size={25} />
          <p>{error}</p>
          <button onClick={fetchProfile}>Try Again</button>
        </div>
      </div>
    );
  }

  if (!manager) return null;

  const center = manager.deliveryCenterId;

  return (
    <div className="delivery-profile-page">

      <div className="profile-page-header">
        <div>
          <h1>My Profile</h1>
          <p>View your personal and delivery center information.</p>
        </div>

        <button className="profile-refresh-btn" onClick={fetchProfile}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="profile-main-card">

        <div className="profile-cover"></div>

        <div className="profile-user-section">
          <div className="profile-avatar">
            <UserRound size={42} />
          </div>

          <div className="profile-user-info">
            <h2>{manager.name || "Delivery Manager"}</h2>
            <p>Delivery Manager</p>
          </div>

          <span
            className={`profile-status ${
              manager.isActive ? "active" : "inactive"
            }`}
          >
            {manager.isActive ? "Active Account" : "Inactive Account"}
          </span>
        </div>

        <div className="profile-details-grid">

          <div className="profile-detail-item">
            <div className="profile-detail-icon blue">
              <UserRound size={20} />
            </div>
            <div>
              <span>Full Name</span>
              <h3>{manager.name || "Not available"}</h3>
            </div>
          </div>

          <div className="profile-detail-item">
            <div className="profile-detail-icon purple">
              <Mail size={20} />
            </div>
            <div>
              <span>Email Address</span>
              <h3>{manager.email || "Not available"}</h3>
            </div>
          </div>

          <div className="profile-detail-item">
            <div className="profile-detail-icon orange">
              <Phone size={20} />
            </div>
            <div>
              <span>Phone Number</span>
              <h3>{manager.phone || "Not available"}</h3>
            </div>
          </div>

          <div className="profile-detail-item">
            <div className="profile-detail-icon green">
              <ShieldCheck size={20} />
            </div>
            <div>
              <span>Account Role</span>
              <h3>Delivery Manager</h3>
            </div>
          </div>

          <div className="profile-detail-item">
            <div className="profile-detail-icon blue">
              <CalendarDays size={20} />
            </div>
            <div>
              <span>Joined Date</span>
              <h3>{formatDate(manager.createdAt)}</h3>
            </div>
          </div>

        </div>
      </div>

      <div className="profile-center-card">

        <div className="profile-section-heading">
          <div className="profile-detail-icon purple">
            <Building2 size={21} />
          </div>

          <div>
            <h2>Assigned Delivery Center</h2>
            <p>Your currently assigned delivery location.</p>
          </div>
        </div>

        {center ? (
          <div className="profile-details-grid center-details">

            <div className="profile-detail-item">
              <div className="profile-detail-icon blue">
                <Building2 size={20} />
              </div>
              <div>
                <span>Center Name</span>
                <h3>{center.centerName || "Not available"}</h3>
              </div>
            </div>

            <div className="profile-detail-item">
              <div className="profile-detail-icon orange">
                <Hash size={20} />
              </div>
              <div>
                <span>Center Code</span>
                <h3>{center.centerCode || "Not available"}</h3>
              </div>
            </div>

            <div className="profile-detail-item">
              <div className="profile-detail-icon green">
                <MapPin size={20} />
              </div>
              <div>
                <span>City</span>
                <h3>{center.city || "Not available"}</h3>
              </div>
            </div>

          </div>
        ) : (
          <p className="no-center-message">
            No delivery center is currently assigned to your account.
          </p>
        )}

      </div>

    </div>
  );
}

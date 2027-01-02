import { useEffect, useState } from "react";
import "./DeliveryCenters.css";

const API_URL = `${(import.meta.env.VITE_API_URL || "").replace(/\/$/, "")}/api/delivery-centers`;

export default function DeliveryCenters() {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creatingCenter, setCreatingCenter] = useState(false);
  const [creatingManager, setCreatingManager] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");

  const [centerForm, setCenterForm] = useState({
    centerName: "",
    centerCode: "",
    address: "",
    city: "",
    state: "",
    pincode: ""
  });

  const [managerForm, setManagerForm] = useState({
    name: "",
    email: "",
    phone: "",
    deliveryCenterId: ""
  });

  // Authentication headers
  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "application/json"
  });

  // Fetch all delivery centers
  const fetchCenters = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch delivery centers.");
      }

      setCenters(Array.isArray(data.centers) ? data.centers : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCenters();
  }, []);

  // Handle center form inputs
  const handleCenterChange = (e) => {
    setCenterForm({
      ...centerForm,
      [e.target.name]: e.target.value
    });
  };

  // Handle manager form inputs
  const handleManagerChange = (e) => {
    setManagerForm({
      ...managerForm,
      [e.target.name]: e.target.value
    });
  };

  // Create delivery center
  const handleCreateCenter = async (e) => {
    e.preventDefault();

    try {
      setCreatingCenter(true);
      setMessage("");
      setError("");
      setTemporaryPassword("");

      const response = await fetch(API_URL, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(centerForm)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create delivery center.");
      }

      setMessage(data.message || "Delivery center created successfully.");

      setCenterForm({
        centerName: "",
        centerCode: "",
        address: "",
        city: "",
        state: "",
        pincode: ""
      });

      await fetchCenters();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreatingCenter(false);
    }
  };

  // Create delivery manager
  const handleCreateManager = async (e) => {
    e.preventDefault();

    try {
      setCreatingManager(true);
      setMessage("");
      setError("");
      setTemporaryPassword("");

      const response = await fetch(`${API_URL}/create-manager`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(managerForm)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create delivery manager.");
      }

      setMessage(data.message || "Delivery manager created successfully.");

      // Display the temporary password returned by backend
      setTemporaryPassword(data.temporaryPassword || "");

      setManagerForm({
        name: "",
        email: "",
        phone: "",
        deliveryCenterId: ""
      });

      await fetchCenters();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreatingManager(false);
    }
  };

  // KPI calculations
  const totalCenters = centers.length;

  const activeCenters = centers.filter(
    (center) => center.isActive !== false
  ).length;

  const inactiveCenters = totalCenters - activeCenters;

  // Only show active centers that don't already have a manager
  const availableCenters = centers.filter(
    (center) => center.isActive !== false && !center.managerId
  );

  return (
    <div className="delivery-centers-page">

      {/* Page Header */}
      <div className="delivery-page-header">
        <div>
          <h2>Delivery Center Management</h2>
          <p>
            Create delivery centers and manage delivery manager assignments.
          </p>
        </div>

        <button
          type="button"
          className="delivery-refresh-btn"
          onClick={fetchCenters}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Success and Error Messages */}
      {message && (
        <div className="delivery-success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="delivery-error-message">
          {error}
        </div>
      )}

      {/* Temporary Password */}
      {temporaryPassword && (
        <div className="temporary-password-box">
          <h4>Delivery Manager Temporary Password</h4>

          <p>
            Share these credentials securely with the delivery manager.
            They must change this password after their first login.
          </p>

          <div className="temporary-password-value">
            <strong>{temporaryPassword}</strong>

            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(temporaryPassword);
              }}
            >
              Copy Password
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="delivery-kpi-grid">

        <div className="delivery-kpi-card">
          <span>Total Centers</span>
          <h3>{totalCenters}</h3>
        </div>

        <div className="delivery-kpi-card">
          <span>Active Centers</span>
          <h3>{activeCenters}</h3>
        </div>

        <div className="delivery-kpi-card">
          <span>Inactive Centers</span>
          <h3>{inactiveCenters}</h3>
        </div>

      </div>

      {/* Forms */}
      <div className="delivery-forms-grid">

        {/* Create Delivery Center */}
        <div className="delivery-form-card">
          <div className="delivery-section-heading">
            <h3>Create Delivery Center</h3>
            <p>Enter the details of the new delivery center.</p>
          </div>

          <form onSubmit={handleCreateCenter}>

            <div className="delivery-form-group">
              <label>Center Name</label>
              <input
                type="text"
                name="centerName"
                placeholder="Example: JRE Amravati Center"
                value={centerForm.centerName}
                onChange={handleCenterChange}
                required
              />
            </div>

            <div className="delivery-form-group">
              <label>Center Code</label>
              <input
                type="text"
                name="centerCode"
                placeholder="Example: JRE-DC01"
                value={centerForm.centerCode}
                onChange={handleCenterChange}
                required
              />
            </div>

            <div className="delivery-form-group">
              <label>Address</label>
              <input
                type="text"
                name="address"
                placeholder="Enter center address"
                value={centerForm.address}
                onChange={handleCenterChange}
                required
              />
            </div>

            <div className="delivery-form-row">
              <div className="delivery-form-group">
                <label>City</label>
                <input
                  type="text"
                  name="city"
                  placeholder="City"
                  value={centerForm.city}
                  onChange={handleCenterChange}
                  required
                />
              </div>

              <div className="delivery-form-group">
                <label>State</label>
                <input
                  type="text"
                  name="state"
                  placeholder="State"
                  value={centerForm.state}
                  onChange={handleCenterChange}
                  required
                />
              </div>
            </div>

            <div className="delivery-form-group">
              <label>PIN Code</label>
              <input
                type="text"
                name="pincode"
                placeholder="6-digit PIN code"
                value={centerForm.pincode}
                onChange={handleCenterChange}
                pattern="[1-9][0-9]{5}"
                maxLength={6}
                required
              />
            </div>

            <button
              type="submit"
              className="delivery-primary-btn"
              disabled={creatingCenter}
            >
              {creatingCenter ? "Creating..." : "Create Delivery Center"}
            </button>

          </form>
        </div>

        {/* Create Delivery Manager */}
        <div className="delivery-form-card">
          <div className="delivery-section-heading">
            <h3>Create Delivery Manager</h3>
            <p>Create a manager account and assign it to a center.</p>
          </div>

          <form onSubmit={handleCreateManager}>

            <div className="delivery-form-group">
              <label>Manager Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter manager name"
                value={managerForm.name}
                onChange={handleManagerChange}
                required
              />
            </div>

            <div className="delivery-form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="manager@example.com"
                value={managerForm.email}
                onChange={handleManagerChange}
                required
              />
            </div>

            <div className="delivery-form-group">
              <label>Mobile Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="10-digit mobile number"
                value={managerForm.phone}
                onChange={handleManagerChange}
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                required
              />
            </div>

            <div className="delivery-form-group">
              <label>Assign Delivery Center</label>

              <select
                name="deliveryCenterId"
                value={managerForm.deliveryCenterId}
                onChange={handleManagerChange}
                required
              >
                <option value="">Select Delivery Center</option>

                {availableCenters.map((center) => (
                  <option key={center._id} value={center._id}>
                    {center.centerName} ({center.centerCode})
                  </option>
                ))}
              </select>

              {availableCenters.length === 0 && (
                <small className="delivery-form-hint">
                  No active centers are available without an assigned manager.
                </small>
              )}
            </div>

            <button
              type="submit"
              className="delivery-primary-btn"
              disabled={creatingManager || availableCenters.length === 0}
            >
              {creatingManager ? "Creating..." : "Create Delivery Manager"}
            </button>

          </form>

          <p className="delivery-form-note">
            A temporary password will be generated. The manager must change
            it after the first login.
          </p>
        </div>

      </div>

      {/* Delivery Centers Table */}
      <div className="delivery-table-card">

        <div className="delivery-section-heading">
          <h3>All Delivery Centers ({totalCenters})</h3>
          <p>View delivery center details and assigned managers.</p>
        </div>

        {loading ? (
          <p className="delivery-table-message">
            Loading delivery centers...
          </p>
        ) : centers.length === 0 ? (
          <p className="delivery-table-message">
            No delivery centers found. Create your first delivery center.
          </p>
        ) : (

          <div className="delivery-table-wrapper">
            <table className="delivery-centers-table">

              <thead>
                <tr>
                  <th>Center Name</th>
                  <th>Center Code</th>
                  <th>Location</th>
                  <th>Manager</th>
                  <th>Phone</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {centers.map((center) => (
                  <tr key={center._id}>

                    <td>
                      <strong>{center.centerName}</strong>
                    </td>

                    <td>{center.centerCode}</td>

                    <td>
                      {center.address}, {center.city}, {center.state} - {center.pincode}
                    </td>

                    <td>
                      {center.managerId?.name || "Not Assigned"}
                      {center.managerId?.email && (
                        <small className="delivery-manager-email">
                          {center.managerId.email}
                        </small>
                      )}
                    </td>

                    <td>{center.managerId?.phone || "—"}</td>

                    <td>
                      <span
                        className={`delivery-status-badge ${
                          center.isActive === false ? "inactive" : "active"
                        }`}
                      >
                        {center.isActive === false ? "Inactive" : "Active"}
                      </span>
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
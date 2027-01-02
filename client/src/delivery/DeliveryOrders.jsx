import { useEffect, useMemo, useState } from "react";
import {
  Package,
  Warehouse,
  Truck,
  CheckCircle,
  Search,
  RefreshCw,
  MapPin,
  Phone,
  UserRound,
  Eye,
  X,
  Clock,
  AlertCircle,
} from "lucide-react";
import "./DeliveryOrders.css";

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

const statusTransitions = {
  "Assigned to Center": ["Received at Center"],
  "Received at Center": ["Out for Delivery"],
  "Out for Delivery": ["Delivered", "Delivery Failed"],
  "Delivery Failed": ["Out for Delivery", "Returned"],
  Delivered: [],
  Returned: [],
};

const filters = [
  "All Orders",
  "Assigned to Center",
  "Received at Center",
  "Out for Delivery",
  "Delivered",
  "Delivery Failed",
  "Returned",
];

const getStatusClass = (status = "") => {
  const classes = {
    "Assigned to Center": "assigned",
    "Received at Center": "received",
    "Out for Delivery": "out-for-delivery",
    Delivered: "delivered",
    "Delivery Failed": "failed",
    Returned: "returned",
  };

  return classes[status] || "default";
};

export default function DeliveryOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All Orders");

  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/delivery/my-orders`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch orders.");
      }

      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Dashboard counts
  const counts = useMemo(() => ({
    total: orders.length,
    assigned: orders.filter(
      (o) => o.deliveryStatus === "Assigned to Center"
    ).length,
    received: orders.filter(
      (o) => o.deliveryStatus === "Received at Center"
    ).length,
    out: orders.filter(
      (o) => o.deliveryStatus === "Out for Delivery"
    ).length,
    delivered: orders.filter(
      (o) => o.deliveryStatus === "Delivered"
    ).length,
    failed: orders.filter(
      (o) => o.deliveryStatus === "Delivery Failed"
    ).length,
  }), [orders]);

  // Search and status filtering
  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch = [
        order.orderNumber,
        order.customer?.name,
        order.customer?.phone,
        order.customer?.address,
      ].some((value) =>
        String(value || "").toLowerCase().includes(term)
      );

      const matchesStatus =
        activeFilter === "All Orders" ||
        order.deliveryStatus === activeFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, activeFilter]);

 

  const handleStatusUpdate = async (order, nextStatus) => {
  if (!nextStatus || updatingOrderId === order._id) return;

  try {
    setUpdatingOrderId(order._id);
    setError("");
    setMessage("");

    const response = await fetch(
      `${API_URL}/api/delivery/${order._id}/update-status`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          deliveryStatus: nextStatus,
          note: "",
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to update delivery status");
    }

    // Update the order immediately in the UI
    setOrders((prevOrders) =>
      prevOrders.map((item) =>
        item._id === order._id
          ? { ...item, ...data.order }
          : item
      )
    );

    setSelectedStatuses((prev) => {
      const updated = { ...prev };
      delete updated[order._id];
      return updated;
    });

    setMessage(data.message || "Delivery status updated successfully.");

  } catch (err) {
    setError(err.message || "Something went wrong.");
  } finally {
    setUpdatingOrderId(null);
  }
};

  const statCards = [
    {
      label: "Total Orders",
      value: counts.total,
      description: "Assigned to your center",
      icon: Package,
      color: "blue",
    },
    {
      label: "At Center",
      value: counts.assigned + counts.received,
      description: "Waiting for dispatch",
      icon: Warehouse,
      color: "orange",
    },
    {
      label: "Out for Delivery",
      value: counts.out,
      description: "Currently in transit",
      icon: Truck,
      color: "purple",
    },
    {
      label: "Delivered",
      value: counts.delivered,
      description: "Successfully completed",
      icon: CheckCircle,
      color: "green",
    },
  ];

  return (
    <div className="delivery-orders-page">

      {/* Page Header */}
      <div className="delivery-page-header">
        <div>
          <h1>Delivery Order Management</h1>
          <p>
            View, track and manage orders assigned to your delivery center.
          </p>
        </div>

        <button
          className="refresh-orders-btn"
          onClick={fetchOrders}
          disabled={loading}
        >
          <RefreshCw size={17} className={loading ? "spinning" : ""} />
          {loading ? "Refreshing..." : "Refresh Orders"}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="delivery-stats-grid">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="delivery-stat-card" key={card.label}>
              <div className={`delivery-stat-icon ${card.color}`}>
                <Icon size={23} />
              </div>

              <div className="delivery-stat-info">
                <p>{card.label}</p>
                <h2>{card.value}</h2>
                <span>{card.description}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Notifications */}
      {message && (
        <div className="delivery-alert success">
          <CheckCircle size={18} />
          <span>{message}</span>
          <button onClick={() => setMessage("")} aria-label="Close message">
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="delivery-alert error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Close error">
            <X size={17} />
          </button>
        </div>
      )}

      {/* Orders Section */}
      <div className="delivery-orders-section">

        <div className="delivery-section-heading">
          <div>
            <h2>Assigned Orders</h2>
            <p>Manage your center's delivery activities.</p>
          </div>

          <span className="delivery-order-count">
            {filteredOrders.length} Orders
          </span>
        </div>

        {/* Search */}
        <div className="delivery-toolbar">
          <div className="delivery-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search order number, customer or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search">
                <X size={17} />
              </button>
            )}
          </div>
        </div>

        {/* Status Filters */}
        <div className="delivery-filter-list">
          {filters.map((filter) => (
            <button
              key={filter}
              className={`delivery-filter-btn ${
                activeFilter === filter ? "active" : ""
              }`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Orders */}
        {loading ? (
          <div className="delivery-loading">
            <RefreshCw className="spinning" size={25} />
            <p>Loading delivery orders...</p>
          </div>
        ) : error && orders.length === 0 ? (
          <div className="delivery-empty-state">
            <AlertCircle size={38} />
            <h3>Unable to load orders</h3>
            <p>Please check your connection and try again.</p>
            <button onClick={fetchOrders}>Try Again</button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="delivery-empty-state">
            <Package size={42} />
            <h3>
              {orders.length === 0
                ? "No Assigned Orders"
                : "No Matching Orders"}
            </h3>
            <p>
              {orders.length === 0
                ? "There are currently no orders assigned to your center."
                : "Try changing your search or delivery status filter."}
            </p>
            {(search || activeFilter !== "All Orders") && (
              <button
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All Orders");
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
          <div className="delivery-orders-table-wrapper">
            <table className="delivery-orders-table">
              <thead>
                <tr>
                  <th>Order Details</th>
                  <th>Customer Information</th>
                  <th>Delivery Address</th>
                  <th>Delivery Status</th>
                  <th>Update Delivery</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => {
                  const nextStatuses =
                    statusTransitions[order.deliveryStatus] || [];

                  const selectedStatus =
                    selectedStatuses[order._id] ||
                    nextStatuses[0] ||
                    "";

                  return (
                    <tr key={order._id}>

                      <td>
                        <div className="order-number-cell">
                          <strong>{order.orderNumber || "N/A"}</strong>
                          <span>Order ID</span>
                        </div>
                      </td>

                      <td>
                        <div className="customer-info-cell">
                          <strong>
                            {order.customer?.name || "N/A"}
                          </strong>
                          <a
                            href={
                              order.customer?.phone
                                ? `tel:${order.customer.phone}`
                                : undefined
                            }
                            onClick={(e) => {
                              if (!order.customer?.phone) e.preventDefault();
                            }}
                          >
                            <Phone size={13} />
                            {order.customer?.phone || "Phone unavailable"}
                          </a>
                        </div>
                      </td>

                      <td>
                        <div className="delivery-address-cell">
                          <MapPin size={16} />
                          <span>{order.customer?.address || "N/A"}</span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`delivery-status-badge ${getStatusClass(
                            order.deliveryStatus
                          )}`}
                        >
                          {order.deliveryStatus || "Not Assigned"}
                        </span>
                      </td>



                       <td>
  {nextStatuses.length > 0 ? (
    <div className="delivery-status-actions">
      <select
        value={selectedStatuses[order._id] || ""}
        disabled={updatingOrderId === order._id}
        onChange={(e) => {
          const newStatus = e.target.value;

          setSelectedStatuses((prev) => ({
            ...prev,
            [order._id]: newStatus,
          }));

          handleStatusUpdate(order, newStatus);
        }}
      >
        <option value="">Select Status</option>

        {nextStatuses.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      {updatingOrderId === order._id && (
        <span>Updating...</span>
      )}
    </div>
  ) : (
    <span className="delivery-completed-text">
      No further action
    </span>
  )}
</td>   

                      <td>
                        <button
                          className="view-order-btn"
                          onClick={() => setSelectedOrder(order)}
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>


          {/* MOBILE ORDER CARDS */}
          <div className="delivery-mobile-order-list">
            {filteredOrders.map((order) => {
              const nextStatuses =
                statusTransitions[order.deliveryStatus] || [];

              return (
                <div
                  className="delivery-order-mobile-card"
                  key={order._id}
                >
                  {/* Card Header */}
                  <div className="delivery-mobile-card-header">
                    <div className="delivery-mobile-order-number">
                      <span>Order Number</span>
                      <strong>{order.orderNumber || "N/A"}</strong>
                    </div>

                    <span
                      className={`delivery-status-badge ${getStatusClass(
                        order.deliveryStatus
                      )}`}
                    >
                      {order.deliveryStatus || "Not Assigned"}
                    </span>
                  </div>

                  {/* Customer Information */}
                  <div className="delivery-mobile-card-body">
                    <div className="delivery-mobile-info">
                      <UserRound size={17} />
                      <div>
                        <span>Customer</span>
                        <strong>
                          {order.customer?.name || "N/A"}
                        </strong>
                      </div>
                    </div>

                    <div className="delivery-mobile-info">
                      <Phone size={17} />
                      <div>
                        <span>Phone Number</span>
                        {order.customer?.phone ? (
                          <a href={`tel:${order.customer.phone}`}>
                            {order.customer.phone}
                          </a>
                        ) : (
                          <strong>N/A</strong>
                        )}
                      </div>
                    </div>

                    <div className="delivery-mobile-info">
                      <MapPin size={17} />
                      <div>
                        <span>Delivery Address</span>
                        <strong>
                          {order.customer?.address || "N/A"}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Update Status */}
                  <div className="delivery-mobile-card-actions">
                    <div className="delivery-mobile-update">
                      <label>Update Delivery Status</label>

                      {nextStatuses.length > 0 ? (
                        <select
                          value={selectedStatuses[order._id] || ""}
                          disabled={updatingOrderId === order._id}
                          onChange={(e) => {
                            const newStatus = e.target.value;

                            setSelectedStatuses((prev) => ({
                              ...prev,
                              [order._id]: newStatus,
                            }));

                            handleStatusUpdate(order, newStatus);
                          }}
                        >
                          <option value="">Select Status</option>

                          {nextStatuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="delivery-completed-text">
                          No further action
                        </span>
                      )}

                      {updatingOrderId === order._id && (
                        <span className="delivery-mobile-updating">
                          Updating...
                        </span>
                      )}
                    </div>

                    <button
                      className="view-order-btn"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <Eye size={16} />
                      View Details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

</>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="delivery-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="delivery-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="delivery-modal-header">
              <div>
                <h2>Order Details</h2>
                <p>{selectedOrder.orderNumber}</p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="delivery-modal-content">

              <div className="delivery-detail-group">
                <h3>Customer Information</h3>

                <div className="delivery-detail-row">
                  <UserRound size={17} />
                  <div>
                    <span>Customer Name</span>
                    <strong>
                      {selectedOrder.customer?.name || "N/A"}
                    </strong>
                  </div>
                </div>

                <div className="delivery-detail-row">
                  <Phone size={17} />
                  <div>
                    <span>Phone Number</span>
                    <strong>
                      {selectedOrder.customer?.phone || "N/A"}
                    </strong>
                  </div>
                </div>

                <div className="delivery-detail-row">
                  <MapPin size={17} />
                  <div>
                    <span>Delivery Address</span>
                    <strong>
                      {selectedOrder.customer?.address || "N/A"}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="delivery-detail-group">
                <h3>Delivery Information</h3>

                <div className="delivery-detail-row">
                  <Package size={17} />
                  <div>
                    <span>Order Number</span>
                    <strong>{selectedOrder.orderNumber || "N/A"}</strong>
                  </div>
                </div>

                <div className="delivery-detail-row">
                  <Clock size={17} />
                  <div>
                    <span>Order Status</span>
                    <strong>{selectedOrder.status || "N/A"}</strong>
                  </div>
                </div>

                <div className="delivery-detail-row">
                  <Truck size={17} />
                  <div>
                    <span>Delivery Status</span>
                    <strong>
                      {selectedOrder.deliveryStatus || "Not Assigned"}
                    </strong>
                  </div>
                </div>
              </div>

            </div>

            <div className="delivery-modal-footer">
              <button onClick={() => setSelectedOrder(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

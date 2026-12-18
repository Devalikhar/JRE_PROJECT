import { useState, useEffect } from "react";
import "./Orders.css";
import {
  ShoppingBag,
  Clock,
  CheckCircle,
  XCircle
} from "lucide-react";

export default function Orders() {
const [orders, setOrders] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

const [currentPage, setCurrentPage] = useState(1);


const ordersPerPage = 5;

  // Get JWT token
  const getToken = () => localStorage.getItem("token");

  // FETCH ALL ORDERS


  const fetchOrders = async () => {
  try {
    setLoading(true);

    const response = await fetch(
      "https://jre-project.onrender.com/api/orders",
      {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      }
    );

    const data = await response.json();

    console.log("Orders API Response:", data);

    if (!response.ok) {
      throw new Error(data.message || "Unable to fetch orders");
    }

    setOrders(Array.isArray(data) ? data : data.orders || []);
    setError("");

  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchOrders();
  }, []);

  // Pagination calculations
const totalOrders = orders.length;

const totalPages = Math.ceil(totalOrders / ordersPerPage);

const startIndex = (currentPage - 1) * ordersPerPage;

const endIndex = Math.min(
  startIndex + ordersPerPage,
  totalOrders
);

const currentOrders = orders.slice(
  startIndex,
  startIndex + ordersPerPage
);


  const pendingOrders = orders.filter(
  (order) => order.status?.toLowerCase() === "pending"
).length;

const deliveredOrders = orders.filter(
  (order) => order.status?.toLowerCase() === "delivered"
).length;

const cancelledOrders = orders.filter(
  (order) => order.status?.toLowerCase() === "cancelled"
).length;


  // UPDATE ORDER STATUS
  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(
        `https://jre-project.onrender.com/api/orders/${id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === id ? data.order : order
        )
      );

    } catch (err) {
      alert(err.message);
      fetchOrders();
    }
  };

  // DELETE ORDER
  const deleteOrder = async (id) => {
  if (!window.confirm("Are you sure you want to delete this order?")) {
    return;
  }

  try {
    const response = await fetch(
      `https://jre-project.onrender.com/api/orders/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete order");
    }

    // If the last order on this page is deleted,
    // move to the previous page.
    if (orders.length === 1 && currentPage > 1) {
      const nextPage = currentPage - 1;
      setCurrentPage(nextPage);
      fetchOrders(nextPage);
    } else {
      fetchOrders(currentPage);
    }

  } catch (err) {
    alert(err.message);
  }
};


  return (
    <div className="orders-page">
      <div className="page-heading">
        <div>
          <h1>Orders Management</h1>
          <p>Track and manage customer orders.</p>
        </div>
      </div>

      {/* ORDER STATISTICS */}
<div className="order-stats-grid">

  <div className="order-stat-card">
    <div className="order-stat-icon total">
      <ShoppingBag size={22} />
    </div>
    <div className="order-stat-info">
      <p>Total Orders</p>
      <h3>{totalOrders}</h3>
    </div>
  </div>

  <div className="order-stat-card">
    <div className="order-stat-icon pending">
      <Clock size={22} />
    </div>
    <div className="order-stat-info">
      <p>Pending Orders</p>
      <h3>{pendingOrders}</h3>
    </div>
  </div>

  <div className="order-stat-card">
    <div className="order-stat-icon delivered">
      <CheckCircle size={22} />
    </div>
    <div className="order-stat-info">
      <p>Delivered Orders</p>
      <h3>{deliveredOrders}</h3>
    </div>
  </div>

  <div className="order-stat-card">
    <div className="order-stat-icon cancelled">
      <XCircle size={22} />
    </div>
    <div className="order-stat-info">
      <p>Cancelled Orders</p>
      <h3>{cancelledOrders}</h3>
    </div>
  </div>

</div>

      <section className="admin-panel">
        <div className="panel-heading">
          <h2>All Orders ({orders.length})</h2>
        </div>

        {loading ? (
          <p>Loading orders...</p>
        ) : error ? (
          <p>{error}</p>
        ) : orders.length === 0 ? (
          <p>No orders found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Update Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {currentOrders.map((order) => (
                  <tr key={order._id}>
                    <td>#{order.orderNumber}</td>

                    <td>{order.customer?.name}</td>

                    <td>
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </td>

                    <td>
                      ₹{order.totalAmount?.toLocaleString("en-IN")}
                    </td>

                    <td>
                      <span
                        className={`status-badge ${order.status.toLowerCase()}`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td>
                      <select
                        className="status-select"
                        value={order.status}
                        onChange={(e) =>
                          updateStatus(order._id, e.target.value)
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>

                    <td>
                      <button onClick={() => deleteOrder(order._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        )}



        {!loading && !error && totalOrders > 0 && (
  <div className="orders-pagination">

    <p className="orders-pagination-info">
      Showing <strong>{startIndex + 1}–{endIndex}</strong>
      {" "}of <strong>{totalOrders}</strong> orders
    </p>

    <div className="orders-pagination-buttons">

      <button
        disabled={currentPage === 1}
        onClick={() => {
          const page = currentPage - 1;
          setCurrentPage(page);
          fetchOrders(page);
        }}
      >
        &lt;
      </button>

      {Array.from(
        { length: Math.min(3, totalPages) },
        (_, index) => {
          const pageNumber =
            currentPage <= 2
              ? index + 1
              : currentPage >= totalPages - 1
              ? totalPages - 2 + index
              : currentPage - 1 + index;

          return (
            <button
              key={pageNumber}
              className={currentPage === pageNumber ? "active" : ""}
              onClick={() => {
                setCurrentPage(pageNumber);
                fetchOrders(pageNumber);
              }}
            >
              {pageNumber}
            </button>
          );
        }
      )}

      <button
        disabled={currentPage === totalPages}
        onClick={() => {
          const page = currentPage + 1;
          setCurrentPage(page);
          fetchOrders(page);
        }}
      >
        &gt;
      </button>

    </div>
  </div>
)}
      </section>
    </div>
  );
}

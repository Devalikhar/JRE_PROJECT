import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Clock,
  Truck,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  RefreshCw,
  ShoppingBag,
  BarChart3,
  TrendingUp,
  ArrowUpRight,
  ClipboardList,
  UserRound
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

import "./DeliveryDashboard.css";

const API_URL = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/$/, "");

const deliveryColors = {
  "Assigned to Center": "#64748B",
  "Received at Center": "#F59E0B",
  "Out for Delivery": "#3B82F6",
  "Delivered": "#16A34A",
  "Delivery Failed": "#EF4444",
  "Returned": "#8B5CF6"
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const getCustomerName = (order) => {
  if (typeof order.customer === "string") {
    return order.customer;
  }

  return order.customer?.name || "Customer";
};

export default function DeliveryDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  }, []);

  // =====================================
  // FETCH ASSIGNED ORDERS
  // =====================================

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/delivery/my-orders`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch assigned orders."
        );
      }

      setOrders(
        Array.isArray(data.orders) ? data.orders : []
      );
    } catch (err) {
      setError(err.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // =====================================
  // DELIVERY STATISTICS
  // =====================================

  const totalOrders = orders.length;

  const pendingAtCenter = orders.filter((order) =>
    ["Assigned to Center", "Received at Center"].includes(
      order.deliveryStatus
    )
  ).length;

  const outForDelivery = orders.filter(
    (order) => order.deliveryStatus === "Out for Delivery"
  ).length;

  const delivered = orders.filter(
    (order) => order.deliveryStatus === "Delivered"
  ).length;

  const deliveryFailed = orders.filter(
    (order) => order.deliveryStatus === "Delivery Failed"
  ).length;

  const returned = orders.filter(
    (order) => order.deliveryStatus === "Returned"
  ).length;

  const deliveryRate = totalOrders
    ? Math.round((delivered / totalOrders) * 100)
    : 0;

  // =====================================
  // KPI CARDS
  // =====================================

  const stats = [
    {
      title: "Total Assigned Orders",
      value: totalOrders,
      subtitle: "Orders assigned to your center",
      icon: Package,
      color: "blue"
    },
    {
      title: "Pending at Center",
      value: pendingAtCenter,
      subtitle: "Awaiting delivery",
      icon: Clock,
      color: "orange"
    },
    {
      title: "Out for Delivery",
      value: outForDelivery,
      subtitle: "Currently in delivery",
      icon: Truck,
      color: "purple"
    },
    {
      title: "Delivered",
      value: delivered,
      subtitle: "Successfully delivered",
      icon: CheckCircle2,
      color: "green"
    },
    {
      title: "Delivery Failed",
      value: deliveryFailed,
      subtitle: "Unsuccessful attempts",
      icon: AlertCircle,
      color: "red"
    },
    {
      title: "Returned",
      value: returned,
      subtitle: "Returned orders",
      icon: RotateCcw,
      color: "gray"
    }
  ];

  // =====================================
  // DELIVERY STATUS DISTRIBUTION
  // =====================================

  const statusData = [
    "Assigned to Center",
    "Received at Center",
    "Out for Delivery",
    "Delivered",
    "Delivery Failed",
    "Returned"
  ].map((status) => ({
    name: status,
    value: orders.filter(
      (order) => order.deliveryStatus === status
    ).length
  }));

  // =====================================
  // LAST 7 DAYS DELIVERY ACTIVITY
  // =====================================

  const activityData = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();

      date.setDate(date.getDate() - (6 - index));
      date.setHours(0, 0, 0, 0);

      return {
        fullDate: date.toDateString(),
        date: date.toLocaleDateString("en-IN", {
          weekday: "short"
        }),
        assigned: 0,
        delivered: 0
      };
    });

    orders.forEach((order) => {
      if (!order.createdAt) return;

      const orderDate = new Date(order.createdAt);

      const day = days.find(
        (item) => item.fullDate === orderDate.toDateString()
      );

      if (day) {
        day.assigned += 1;

        if (order.deliveryStatus === "Delivered") {
          day.delivered += 1;
        }
      }
    });

    return days;
  }, [orders]);

  // =====================================
  // RECENT ASSIGNED ORDERS
  // =====================================

  const recentOrders = useMemo(() => {
    return [...orders]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      )
      .slice(0, 5);
  }, [orders]);

  // =====================================
  // CUSTOM CHART TOOLTIP
  // =====================================

  const ActivityTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;

    return (
      <div className="delivery-chart-tooltip">
        <strong>{label}</strong>

        {payload.map((item) => (
          <p key={item.dataKey}>
            {item.name}: {item.value}
          </p>
        ))}
      </div>
    );
  };

  // =====================================
  // DASHBOARD UI
  // =====================================

  return (
    <div className="delivery-dashboard">

      {/* PAGE HEADER */}

      <div className="delivery-dashboard-topbar">
        <div className="delivery-breadcrumb">
          <span>Overview</span>
          <span>/</span>
          <strong>Dashboard</strong>
        </div>

        <div className="delivery-profile">
          <div className="delivery-profile-avatar">
            {(user.name || "D").charAt(0).toUpperCase()}
          </div>

          <span>{user.name || "Delivery Manager"}</span>
          <UserRound size={17} />
        </div>
      </div>

      <div className="delivery-dashboard-main">

        {/* DASHBOARD HEADING */}

        <div className="delivery-dashboard-heading">
          <div>
            <span className="delivery-eyebrow">
              JRE DELIVERY MANAGEMENT
            </span>

            <h1>Delivery Dashboard</h1>

            <p>
              Monitor your assigned orders and delivery operations.
            </p>
          </div>

          <button
            className="delivery-refresh-button"
            onClick={fetchOrders}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "delivery-refresh-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="delivery-error">
            <AlertCircle size={18} />
            <span>{error}</span>

            <button onClick={fetchOrders}>
              Try Again
            </button>
          </div>
        )}

        {/* KPI CARDS */}

        <div className="delivery-stats">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                className="delivery-stat-card"
                key={stat.title}
              >
                <div className="delivery-stat-icon-row">
                  <div className={`delivery-stat-icon ${stat.color}`}>
                    <Icon size={22} />
                  </div>
                </div>

                <div className="delivery-stat-details">
                  <span>{stat.title}</span>

                  <h2>{loading ? "—" : stat.value}</h2>

                  <p>{stat.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* ANALYTICS */}

        <div className="delivery-analytics-grid">

          {/* DELIVERY ACTIVITY */}

          <section className="delivery-panel delivery-activity-panel">
            <div className="delivery-panel-heading">
              <div className="delivery-panel-title">
                <div className="delivery-panel-icon blue">
                  <BarChart3 size={19} />
                </div>

                <div>
                  <h2>Delivery Activity</h2>
                  <p>Assigned and delivered orders over the last 7 days</p>
                </div>
              </div>
            </div>

            <div className="delivery-chart-legend">
              <span>
                <i className="delivery-legend-dot assigned-dot" />
                Assigned
              </span>

              <span>
                <i className="delivery-legend-dot delivered-dot" />
                Delivered
              </span>
            </div>

            <div className="delivery-activity-chart">
              {loading ? (
                <div className="delivery-chart-empty">
                  Loading analytics...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={activityData}
                    margin={{
                      top: 12,
                      right: 12,
                      left: -18,
                      bottom: 0
                    }}
                  >
                    <CartesianGrid
                      stroke="#E9EDF4"
                      strokeDasharray="4 4"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#718096", fontSize: 12 }}
                    />

                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#718096", fontSize: 11 }}
                    />

                    <Tooltip content={<ActivityTooltip />} />

                    <Bar
                      dataKey="assigned"
                      name="Assigned"
                      fill="#3B82F6"
                      radius={[5, 5, 0, 0]}
                      barSize={18}
                    />

                    <Bar
                      dataKey="delivered"
                      name="Delivered"
                      fill="#16A34A"
                      radius={[5, 5, 0, 0]}
                      barSize={18}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </section>

          {/* DELIVERY STATUS */}

          <section className="delivery-panel delivery-status-panel">
            <div className="delivery-panel-heading">
              <div className="delivery-panel-title">
                <div className="delivery-panel-icon purple">
                  <ShoppingBag size={19} />
                </div>

                <div>
                  <h2>Delivery Status</h2>
                  <p>Distribution of assigned orders</p>
                </div>
              </div>
            </div>

            <div className="delivery-status-content">
              {loading ? (
                <div className="delivery-chart-empty">
                  Loading...
                </div>
              ) : (
                <>
                  <div className="delivery-donut">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={82}
                          paddingAngle={3}
                          stroke="none"
                        >
                          {statusData.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={deliveryColors[entry.name]}
                            />
                          ))}
                        </Pie>

                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="delivery-donut-center">
                      <strong>{totalOrders}</strong>
                      <span>Total Orders</span>
                    </div>
                  </div>

                  <div className="delivery-status-legend">
                    {statusData.map((item) => (
                      <div
                        className="delivery-status-legend-item"
                        key={item.name}
                      >
                        <span
                          className="delivery-legend-dot"
                          style={{
                            background: deliveryColors[item.name]
                          }}
                        />

                        <span>{item.name}</span>
                        <strong>{item.value}</strong>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        {/* RECENT ORDERS + PERFORMANCE */}

        <div className="delivery-content-grid">

          {/* RECENT ORDERS */}

          <section className="delivery-panel delivery-recent-panel">
            <div className="delivery-panel-heading">
              <div className="delivery-panel-title">
                <div className="delivery-panel-icon blue">
                  <ShoppingBag size={19} />
                </div>

                <div>
                  <h2>Recent Assigned Orders</h2>
                  <p>Latest orders assigned to your center</p>
                </div>
              </div>

              <Link
                to="/delivery/orders"
                className="delivery-view-link"
              >
                View All <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="delivery-table-wrapper">
              <table className="delivery-dashboard-table">
                <thead>
                  <tr>
                    <th>Order Number</th>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Date</th>
                    <th>Delivery Status</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="delivery-table-message">
                        Loading orders...
                      </td>
                    </tr>
                  ) : recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="delivery-table-message">
                        No assigned orders available.
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((order) => {
                      const status =
                        order.deliveryStatus || "Not Assigned";

                      return (
                        <tr key={order._id}>
                          <td className="delivery-order-id">
                            #{order.orderNumber || order._id?.slice(-6)}
                          </td>

                          <td>{getCustomerName(order)}</td>

                          <td>{order.customer?.phone || "—"}</td>

                          <td>{formatDate(order.createdAt)}</td>

                          <td>
                            <span
                              className={`delivery-status-badge ${status
                                .toLowerCase()
                                .replaceAll(" ", "-")}`}
                            >
                              {status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>



{/* MOBILE RECENT ORDER CARDS */}
<div className="delivery-mobile-orders">
  {loading ? (
    <p className="delivery-mobile-message">Loading orders...</p>
  ) : recentOrders.length === 0 ? (
    <p className="delivery-mobile-message">
      No assigned orders available.
    </p>
  ) : (
    recentOrders.map((order) => {
      const status = order.deliveryStatus || "Not Assigned";

      return (
        <div className="delivery-mobile-order-card" key={order._id}>
          <div className="delivery-mobile-order-top">
            <strong>
              #{order.orderNumber || order._id?.slice(-6)}
            </strong>

            <span
              className={`delivery-status-badge ${status
                .toLowerCase()
                .replaceAll(" ", "-")}`}
            >
              {status}
            </span>
          </div>

          <div className="delivery-mobile-order-details">
            <div>
              <span>Customer</span>
              <strong>{getCustomerName(order)}</strong>
            </div>

            <div>
              <span>Phone</span>
              <strong>{order.customer?.phone || "—"}</strong>
            </div>

            <div>
              <span>Order Date</span>
              <strong>{formatDate(order.createdAt)}</strong>
            </div>
          </div>
        </div>
      );
    })
  )}
</div>

          </section>

          {/* DELIVERY PERFORMANCE */}

          <section className="delivery-panel delivery-performance-panel">
            <div className="delivery-panel-heading">
              <div className="delivery-panel-title">
                <div className="delivery-panel-icon green">
                  <TrendingUp size={19} />
                </div>

                <div>
                  <h2>Delivery Performance</h2>
                  <p>Overall delivery summary</p>
                </div>
              </div>
            </div>

            <div className="delivery-performance-content">
              <div className="delivery-performance-rate">
                <div>
                  <span>Successful Delivery Rate</span>
                  <h2>{loading ? "—" : `${deliveryRate}%`}</h2>
                </div>

                <CheckCircle2 size={28} />
              </div>

              <div className="delivery-performance-track">
                <div
                  className="delivery-performance-fill"
                  style={{
                    width: `${deliveryRate}%`
                  }}
                />
              </div>

              <div className="delivery-performance-summary">
                <div>
                  <span>Delivered</span>
                  <strong>{delivered}</strong>
                </div>

                <div>
                  <span>Failed</span>
                  <strong>{deliveryFailed}</strong>
                </div>

                <div>
                  <span>Returned</span>
                  <strong>{returned}</strong>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* QUICK ACTIONS */}

        <section className="delivery-panel delivery-quick-actions">
          <div className="delivery-panel-heading">
            <div className="delivery-panel-title">
              <div className="delivery-panel-icon orange">
                <ClipboardList size={19} />
              </div>

              <div>
                <h2>Quick Actions</h2>
                <p>Quick access to delivery operations</p>
              </div>
            </div>
          </div>

          <div className="delivery-quick-actions-list">
            <Link
              to="/delivery/orders"
              className="delivery-quick-action primary"
            >
              <ShoppingBag size={19} />
              <span>Order Management</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>

        {/* FOOTER */}

        <div className="delivery-dashboard-footer">
          <span>
            © {new Date().getFullYear()} Jaanta Raja Enterprises
          </span>

          <span>JRE Delivery Management Panel</span>
        </div>

      </div>
    </div>
  );
}
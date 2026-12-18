import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Package,
  ShoppingBag,
  Users,
  IndianRupee,
  RefreshCw,
  ArrowUpRight,
  TrendingUp,
  CalendarDays,
  Clock,
  Truck,
  CheckCircle2,
  AlertCircle,
  Plus,
  Bell,
  ChevronDown,
  BarChart3,
  Wallet,
  UserRound,
  Eye
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

import "./AdminDashboard.css";

const API_URL = "https://jre-project.onrender.com/api";

const getArray = (data) => {
  if (Array.isArray(data)) return data;

  return (
    data?.products ||
    data?.orders ||
    data?.users ||
    data?.data ||
    []
  );
};

const getOrderAmount = (order) => {
  if (order.totalAmount != null) {
    return Number(order.totalAmount) || 0;
  }

  if (order.totalPrice != null) {
    return Number(order.totalPrice) || 0;
  }

  if (order.amount != null) {
    return Number(order.amount) || 0;
  }

  return (order.items || []).reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
        Number(item.quantity || 1),
    0
  );
};

const getCustomerName = (order) => {
  if (typeof order.customer === "string") {
    return order.customer;
  }

  return (
    order.customer?.name ||
    order.customerName ||
    order.name ||
    "Customer"
  );
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const formatCurrency = (amount) => {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 0
  })}`;
};

const statusColors = {
  Pending: "#F59E0B",
  Processing: "#3B82F6",
  Shipped: "#8B5CF6",
  Delivered: "#16A34A",
  Cancelled: "#EF4444"
};

const normalizeStatus = (status) => {
  const value = (status || "Pending").toLowerCase();

  return (
    value.charAt(0).toUpperCase() + value.slice(1)
  );
};

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [dateRange, setDateRange] = useState("7days");

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const isSuperAdmin = user.role === "superadmin";

  // =====================================
  // FETCH DASHBOARD DATA
  // =====================================

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [productResponse, orderResponse] =
        await Promise.all([
          fetch(`${API_URL}/products`, { headers }),
          fetch(`${API_URL}/orders`, { headers })
        ]);

      if (!productResponse.ok || !orderResponse.ok) {
        throw new Error("Unable to load dashboard data.");
      }

      const [productData, orderData] = await Promise.all([
        productResponse.json(),
        orderResponse.json()
      ]);

      setProducts(getArray(productData));
      setOrders(getArray(orderData));

      // Only SuperAdmin can access customer information.
      if (isSuperAdmin) {
        const userResponse = await fetch(
          `${API_URL}/users`,
          { headers }
        );

        if (!userResponse.ok) {
          throw new Error(
            `Users API error: ${userResponse.status}`
          );
        }

        const userData = await userResponse.json();

        setUsers(getArray(userData));
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // =====================================
  // DATE FILTER
  // =====================================

  const filteredOrders = useMemo(() => {
    const now = new Date();
    const start = new Date(now);

    if (dateRange === "today") {
      start.setHours(0, 0, 0, 0);
    }

    if (dateRange === "7days") {
      start.setDate(now.getDate() - 6);
      start.setHours(0, 0, 0, 0);
    }

    if (dateRange === "30days") {
      start.setDate(now.getDate() - 29);
      start.setHours(0, 0, 0, 0);
    }

    if (dateRange === "6months") {
      start.setMonth(now.getMonth() - 5, 1);
      start.setHours(0, 0, 0, 0);
    }

    return orders.filter((order) => {
      if (!order.createdAt) return false;

      const orderDate = new Date(order.createdAt);

      return orderDate >= start && orderDate <= now;
    });
  }, [orders, dateRange]);

  // =====================================
  // REVENUE CALCULATION
  // =====================================

  const validOrders = filteredOrders.filter((order) => {
    const paymentStatus =
      order.paymentStatus?.toLowerCase();

    const orderStatus = order.status?.toLowerCase();

    return (
      (
        paymentStatus === "paid" ||
        orderStatus === "delivered"
      ) &&
      orderStatus !== "cancelled"
    );
  });

  const totalRevenue = validOrders.reduce(
    (total, order) => total + getOrderAmount(order),
    0
  );

  // =====================================
  // CUSTOMER DATA
  // =====================================

  const totalCustomers = users.filter(
    (item) => item.role === "user"
  ).length;

  // =====================================
  // KPI STATISTICS
  // =====================================

  const stats = [
    {
      title: "Total Products",
      value: products.length,
      subtitle: "Products in catalog",
      icon: Package,
      color: "blue"
    },
    {
      title: "Total Orders",
      value: orders.length,
      subtitle: "All orders received",
      icon: ShoppingBag,
      color: "purple"
    },
    {
      title: "Total Customers",
      value: isSuperAdmin
        ? totalCustomers
        : "Restricted",
      subtitle: isSuperAdmin
        ? "Registered customers"
        : "SuperAdmin access only",
      icon: Users,
      color: "green"
    },
    {
      title: "Total Revenue",
      value: formatCurrency(totalRevenue),
      subtitle: "Eligible orders in selected period",
      icon: IndianRupee,
      color: "orange"
    }
  ];

  // =====================================
  // LAST SEVEN DAYS SALES ANALYTICS
  // =====================================

  const chartData = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();

      date.setDate(date.getDate() - (6 - index));
      date.setHours(0, 0, 0, 0);

      return {
        fullDate: date.toDateString(),
        date: date.toLocaleDateString("en-IN", {
          weekday: "short"
        }),
        orders: 0,
        revenue: 0,
        users: 0
      };
    });

    orders.forEach((order) => {
      if (!order.createdAt) return;

      const orderDate = new Date(order.createdAt);
      const day = days.find(
        (item) =>
          item.fullDate === orderDate.toDateString()
      );

      if (!day) return;

      day.orders += 1;

      const paymentStatus =
        order.paymentStatus?.toLowerCase();

      const orderStatus = order.status?.toLowerCase();

      if (
        (
          paymentStatus === "paid" ||
          orderStatus === "delivered"
        ) &&
        orderStatus !== "cancelled"
      ) {
        day.revenue += getOrderAmount(order);
      }
    });

    users.forEach((customer) => {
      if (!customer.createdAt || customer.role !== "user") {
        return;
      }

      const customerDate = new Date(customer.createdAt);

      const day = days.find(
        (item) =>
          item.fullDate === customerDate.toDateString()
      );

      if (day) day.users += 1;
    });

    return days;
  }, [orders, users]);

  // =====================================
  // ORDER STATUS DISTRIBUTION
  // =====================================

  const orderStatusData = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled"
  ].map((status) => ({
    name: status,
    value: filteredOrders.filter(
      (order) =>
        order.status?.toLowerCase() ===
        status.toLowerCase()
    ).length
  }));

  const totalFilteredOrders = filteredOrders.length;

  // =====================================
  // TOP SELLING PRODUCTS
  // =====================================

  const topProducts = useMemo(() => {
    const salesMap = {};

    orders.forEach((order) => {
      if (order.status?.toLowerCase() === "cancelled") {
        return;
      }

      (order.items || []).forEach((item) => {
        const key = item.productId || item.name;

        if (!key) return;

        if (!salesMap[key]) {
          salesMap[key] = {
            name: item.name || "Product",
            image: Array.isArray(item.image)
              ? item.image[0]
              : item.image,
            sales: 0
          };
        }

        salesMap[key].sales += Number(item.quantity || 1);
      });
    });

    return Object.values(salesMap)
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);
  }, [orders]);

  // =====================================
  // RECENT ORDERS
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
  // CUSTOM TOOLTIP
  // =====================================

  const RevenueTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;

    return (
      <div className="dashboard-tooltip">
        <strong>{label}</strong>

        {payload.map((item) => (
          <p key={item.dataKey}>
            {item.name}:{" "}
            {item.dataKey === "revenue"
              ? formatCurrency(item.value)
              : item.value}
          </p>
        ))}
      </div>
    );
  };

  // =====================================
  // DASHBOARD UI
  // =====================================

  return (
    <div className="dashboard-page">

      {/* PAGE HEADER */}

      <div className="dashboard-topbar">
        <div className="dashboard-breadcrumb">
          <span>Overview</span>
          <span>/</span>
          <strong>Dashboard</strong>
        </div>

        <div className="dashboard-top-actions">
          <button
            className="notification-button"
            type="button"
            aria-label="Notifications"
          >
            <Bell size={19} />
          </button>

          <div className="dashboard-profile">
            <div className="profile-avatar">
              {(user.name || user.username || "A")
                .charAt(0)
                .toUpperCase()}
            </div>

            <span>{user.name || user.username || "Admin"}</span>
            <ChevronDown size={15} />
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}

      <div className="dashboard-main">

        <div className="dashboard-heading">
          <div>
            <span className="dashboard-eyebrow">
              JRE MANAGEMENT PANEL
            </span>

            <h1>Dashboard Overview</h1>

            <p>
              Welcome back! Here's what's happening with JRE.
            </p>
          </div>

          <div className="dashboard-heading-actions">

            <div className="date-filter">
              <CalendarDays size={17} />

              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                aria-label="Select date range"
              >
                <option value="today">Today</option>
                <option value="7days">Last 7 days</option>
                <option value="30days">Last 30 days</option>
                <option value="6months">Last 6 months</option>
              </select>

              <ChevronDown size={15} />
            </div>

            <button
              className="dashboard-refresh"
              onClick={fetchDashboardData}
              disabled={loading}
            >
              <RefreshCw
                size={16}
                className={loading ? "refresh-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="dashboard-error">
            <AlertCircle size={18} />
            <span>{error}</span>

            <button onClick={fetchDashboardData}>
              Try Again
            </button>
          </div>
        )}

        {/* KPI CARDS */}

        <div className="dashboard-stats">

          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                className="dashboard-stat-card"
                key={stat.title}
              >
                <div className="stat-card-top">
                  <div className={`stat-icon ${stat.color}`}>
                    <Icon size={23} />
                  </div>

                  {/* <span className="stat-card-label">
                    {stat.title}
                  </span> */}
                </div>

                <div className="stat-details">
                   <span className="stat-card-label">
                    {stat.title}
                  </span>
                  <h2>
                    {loading ? "—" : stat.value}
                  </h2>

                  <p>{stat.subtitle}</p>
                </div>
              </div>
            );
          })}

        </div>

        {/* ANALYTICS ROW */}

        <div className="dashboard-analytics-grid">

          {/* SALES ANALYTICS */}

          <section className="dashboard-panel sales-panel">

            <div className="panel-heading">
              <div className="panel-title">
                <div className="panel-heading-icon blue">
                  <BarChart3 size={19} />
                </div>

                <div>
                  <h2>Sales & Orders Analytics</h2>
                  <p>Daily performance over the last 7 days</p>
                </div>
              </div>
            </div>

            <div className="chart-legend">
              <span>
                <i className="legend-dot revenue-dot" />
                Revenue
              </span>

              <span>
                <i className="legend-dot orders-dot" />
                Orders
              </span>
            </div>

            <div className="sales-chart">
              {loading ? (
                <div className="chart-empty">
                  Loading analytics...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{
                      top: 12,
                      right: 12,
                      left: 0,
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
                      yAxisId="revenue"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#718096", fontSize: 11 }}
                      tickFormatter={(value) =>
                        value >= 1000
                          ? `₹${(value / 1000).toFixed(0)}k`
                          : `₹${value}`
                      }
                      width={48}
                    />

                    <YAxis
                      yAxisId="orders"
                      orientation="right"
                      hide
                      allowDecimals={false}
                    />

                    <Tooltip content={<RevenueTooltip />} />

                    <Line
                      yAxisId="revenue"
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue"
                      stroke="#2563EB"
                      strokeWidth={3}
                      dot={{
                        r: 4,
                        fill: "#2563EB",
                        strokeWidth: 2,
                        stroke: "#fff"
                      }}
                      activeDot={{ r: 6 }}
                    />

                    <Line
                      yAxisId="orders"
                      type="monotone"
                      dataKey="orders"
                      name="Orders"
                      stroke="#F59E0B"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

          </section>

          {/* ORDER STATUS */}

          <section className="dashboard-panel status-panel">

            <div className="panel-heading">
              <div className="panel-title">
                <div className="panel-heading-icon purple">
                  <ShoppingBag size={19} />
                </div>

                <div>
                  <h2>Order Status</h2>
                  <p>Order distribution by status</p>
                </div>
              </div>
            </div>

            <div className="status-chart">

              {loading ? (
                <div className="chart-empty">
                  Loading...
                </div>
              ) : (
                <>
                  <div className="status-donut">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={orderStatusData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={57}
                          outerRadius={82}
                          paddingAngle={3}
                          stroke="none"
                        >
                          {orderStatusData.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={statusColors[entry.name]}
                            />
                          ))}
                        </Pie>

                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="donut-center">
                      <strong>{totalFilteredOrders}</strong>
                      <span>Total Orders</span>
                    </div>
                  </div>

                  <div className="status-legend">
                    {orderStatusData.map((item) => (
                      <div
                        className="status-legend-item"
                        key={item.name}
                      >
                        <span
                          className="legend-dot"
                          style={{
                            background: statusColors[item.name]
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

        {/* RECENT ORDERS + TOP PRODUCTS */}

        <div className="dashboard-content-grid">

          {/* RECENT ORDERS */}

          <section className="dashboard-panel orders-panel">

            <div className="panel-heading">
              <div className="panel-title">
                <div className="panel-heading-icon blue">
                  <ShoppingBag size={19} />
                </div>

                <div>
                  <h2>Recent Orders</h2>
                  <p>Latest customer transactions</p>
                </div>
              </div>

              <a href="/admin/orders" className="panel-view-link">
                View All <ArrowUpRight size={15} />
              </a>
            </div>

            <div className="dashboard-table-wrapper">

              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>

                  {loading ? (
                    <tr>
                      <td colSpan="6" className="table-message">
                        Loading orders...
                      </td>
                    </tr>
                  ) : recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="table-message">
                        No orders available yet.
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((order) => {
                      const status = normalizeStatus(order.status);

                      return (
                        <tr key={order._id}>
                          <td className="order-id">
                            #{order.orderNumber || order._id?.slice(-6)}
                          </td>

                          <td>
                            <div className="customer-cell">
                              <div className="customer-avatar">
                                {getCustomerName(order)
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>

                              <span>{getCustomerName(order)}</span>
                            </div>
                          </td>

                          <td>
                            {formatDate(order.createdAt)}
                          </td>

                          <td className="amount-cell">
                            {formatCurrency(getOrderAmount(order))}
                          </td>

                          <td>
                            {order.paymentMethod ||
                              order.paymentType ||
                              "—"}
                          </td>

                          <td>
                            <span
                              className={`order-status ${
                                status.toLowerCase()
                              }`}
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

          </section>

          {/* TOP PRODUCTS */}

          <section className="dashboard-panel products-panel">

            <div className="panel-heading">
              <div className="panel-title">
                <div className="panel-heading-icon orange">
                  <TrendingUp size={19} />
                </div>

                <div>
                  <h2>Top Selling Products</h2>
                  <p>Based on actual order quantities</p>
                </div>
              </div>
            </div>

            <div className="top-products-list">

              {loading ? (
                <div className="chart-empty">
                  Loading products...
                </div>
              ) : topProducts.length === 0 ? (
                <div className="chart-empty">
                  No product sales available yet.
                </div>
              ) : (
                topProducts.map((product, index) => (
                  <div
                    className="top-product-item"
                    key={`${product.name}-${index}`}
                  >
                    <div className="top-product-image">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <Package size={22} />
                      )}
                    </div>

                    <div className="top-product-details">
                      <h4>{product.name}</h4>
                      <span>Product sales</span>
                    </div>

                    <strong>{product.sales} sold</strong>
                  </div>
                ))
              )}

            </div>

          </section>

        </div>

        {/* BOTTOM ANALYTICS */}

        <div className="dashboard-bottom-grid">

          {/* NEW CUSTOMERS */}

          <section className="dashboard-panel customers-panel">

            <div className="panel-heading">
              <div className="panel-title">
                <div className="panel-heading-icon green">
                  <Users size={19} />
                </div>

                <div>
                  <h2>New Customers</h2>
                  <p>Customer registrations over the last 7 days</p>
                </div>
              </div>
            </div>

            <div className="customers-chart">

              {loading ? (
                <div className="chart-empty">
                  Loading customers...
                </div>
              ) : !isSuperAdmin ? (
                <div className="restricted-message">
                  <Users size={25} />
                  <p>Customer analytics are available to SuperAdmin only.</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{
                      top: 10,
                      right: 10,
                      left: -20,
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

                    <Tooltip />

                    <Bar
                      dataKey="users"
                      name="New Customers"
                      fill="#2563EB"
                      radius={[5, 5, 0, 0]}
                      barSize={28}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}

            </div>

          </section>

          {/* QUICK ACTIONS */}

          <section className="dashboard-panel quick-actions-panel">

            <div className="panel-heading">
              <div className="panel-title">
                <div className="panel-heading-icon orange">
                  <Plus size={19} />
                </div>

                <div>
                  <h2>Quick Actions</h2>
                  <p>Frequently used operations</p>
                </div>
              </div>
            </div>

            <div className="quick-actions-list">

              <a
                href="/admin/add-product"
                className="quick-action primary-action"
              >
                <Package size={19} />
                <span>Add Product</span>
                <ArrowUpRight size={15} />
              </a>

              <a
                href="/admin/orders"
                className="quick-action"
              >
                <ShoppingBag size={19} />
                <span>View Orders</span>
                <ArrowUpRight size={15} />
              </a>

              {isSuperAdmin && (
                <a
                  href="/admin/users"
                  className="quick-action"
                >
                  <Users size={19} />
                  <span>Manage Customers</span>
                  <ArrowUpRight size={15} />
                </a>
              )}

            </div>

          </section>

        </div>

        <div className="dashboard-footer">
          <span>© {new Date().getFullYear()} Jaanta Raja Enterprises</span>
          <span>JRE Management Panel</span>
        </div>

      </div>
    </div>
  );
}

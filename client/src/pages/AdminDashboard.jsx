import { useEffect, useState } from "react";
import { NavLink,useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    ShieldCheck,
    Package,
    ShoppingBag,
    BarChart3,
    Settings,
    LogOut
} from "lucide-react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";
import "./AdminDashboard.css";
import {
  DashboardSkeleton
} from "../components/skeletons/Skeletons";

export default function AdminDashboard() {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const token = localStorage.getItem("token");

    const isSuperAdmin = user.role === "superadmin";

    const [stats, setStats] = useState({
        totalUsers: 0,
        totalAdmins: 0,
        totalProducts: 0,
        totalOrders: 0
    });

    const [loading, setLoading] = useState(true);

    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const navigate = useNavigate();
    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await fetch(
                    `${import.meta.env.VITE_API_URL}/api/admin/dashboard-stats`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                console.log("Dashboard API response:", response.status, data);

                if (!response.ok) {
    console.log("Dashboard API Status:", response.status);
    console.log("Dashboard API Message:", data);

    throw new Error(
        data.message || `Dashboard API error: ${response.status}`
    );
}
                setStats(data.stats);
                setChartData({
                orders: data.chartData?.orders || [],
                users: data.chartData?.users || []
                });

            } catch (error) {
                console.error("Dashboard error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [token]);

    const menuItems = [
  {
    name: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard
  },

  ...(isSuperAdmin ? [
    {
      name: "Manage Admins",
      path: "/admin/manage-admins",
      icon: ShieldCheck
    },
    {
      name: "Manage Users",
      path: "/admin/users",
      icon: Users
    }
  ] : []),

  {
    name: "Manage Products",
    path: "/admin/products",
    icon: Package
  },
  {
    name: "Manage Orders",
    path: "/admin/orders",
    icon: ShoppingBag
  },
  {
    name: "Reports",
    path: "/admin/reports",
    icon: BarChart3
  },
  {
    name: "Settings",
    path: "/admin/settings",
    icon: Settings
  }
];

    const cards = [
        {
            title: "Total Users",
            value: stats.totalUsers,
            icon: Users
        },
        {
            title: "Total Admins",
            value: stats.totalAdmins,
            icon: ShieldCheck
        },
        {
            title: "Total Products",
            value: stats.totalProducts,
            icon: Package
        },
        {
            title: "Total Orders",
            value: stats.totalOrders,
            icon: ShoppingBag
        }
    ];

    const [chartData, setChartData] = useState({
    orders: [],
    users: []
    });


    if (loading) {
        return <DashboardSkeleton />;
    }
    return (
        <div className="admin-layout">

            <aside className="admin-sidebar">
               
                <div className="admin-logo">
                    <h2>JRE</h2>
                    <span>Management Portal</span>
                </div>

                <div className="admin-profile">
                    <div className="profile-avatar">
                        {user.name?.charAt(0)?.toUpperCase() || "A"}
                    </div>

                    <div>
                        <h4>{user.name || "Administrator"}</h4>
                        <span>
                            {isSuperAdmin ? "Super Admin" : "Admin"}
                        </span>
                    </div>
                </div>

                <nav className="admin-navigation">
                    <p className="nav-heading">MAIN MENU</p>

                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                end={item.path === "/admin/dashboard"}
                                className={({ isActive }) =>
                                    isActive ? "nav-link active" : "nav-link"
                                }
                            >
                                <Icon size={19} />
                                <span>{item.name}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <button
                    className="admin-logout"
                    onClick={() => {
                        localStorage.removeItem("token");
                        localStorage.removeItem("user");
                        navigate("/login", { replace: true });

                    }}
                >
                    <LogOut size={19} />
                    Logout
                </button>

            </aside>

            <main className="admin-main">

                <header className="admin-topbar">
                    <div>
                        <h2>Dashboard</h2>
                        <p>Welcome back, {user.name || "Admin"}</p>
                    </div>

                    <div className="topbar-role">
                        <ShieldCheck size={18} />
                        {isSuperAdmin ? "Super Admin" : "Admin"}
                    </div>
                </header>

                <section className="dashboard-welcome">
                    <div>
                        <h2>Welcome to JRE</h2>
                        <p>
                            Manage your e-commerce platform from one place.
                        </p>
                    </div>
                </section>

                <section className="dashboard-stats">

                    {cards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <div className="stat-card" key={card.title}>
                                <div className="stat-icon">
                                    <Icon size={23} />
                                </div>

                                <div>
                                    <p>{card.title}</p>

                                    {/* <h2>
                                        {loading ? "..." : card.value}
                                    </h2> */}
                                    <h2>{card.value}</h2>
                                </div>
                            </div>
                        );
                    })}

                </section>



                
<section className="dashboard-charts">

    <div className="chart-card">
        <div className="chart-header">
            <div>
                <h3>Orders Analytics</h3>
                <p>Orders received in the last 7 days</p>
            </div>
            <ShoppingBag size={21} />
        </div>

        <div className="chart-container">
            <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData.orders}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar
                        dataKey="total"
                        name="Orders"
                        fill="#2874f0"
                        radius={[5, 5, 0, 0]}
                        barSize={32}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    </div>

    <div className="chart-card">
        <div className="chart-header">
            <div>
                <h3>User Growth</h3>
                <p>New registrations in the last 7 days</p>
            </div>
            <Users size={21} />
        </div>

        <div className="chart-container">
            <ResponsiveContainer width="100%" height={280}>
                <LineChart data={chartData.users}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Line
                        type="monotone"
                        dataKey="total"
                        name="New Users"
                        stroke="#16a36a"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    </div>

</section>


                <section className="dashboard-bottom">
                    <div className="dashboard-info">
                        <h3>Account Information</h3>

                        <div className="info-row">
                            <span>Name</span>
                            <strong>{user.name}</strong>
                        </div>

                        <div className="info-row">
                            <span>Email</span>
                            <strong>{user.email}</strong>
                        </div>

                        <div className="info-row">
                            <span>Role</span>
                            <strong>
                                {isSuperAdmin ? "Super Admin" : "Admin"}
                            </strong>
                        </div>
                    </div>

                    <div className="dashboard-info">
                        <h3>Platform Access</h3>

                        <p>
                            {isSuperAdmin
                                ? "You have full administrative access, including admin account management."
                                : "You can manage products, users and orders. Admin account management is restricted."
                            }
                        </p>
                    </div>
                </section>

            </main>
        </div>
    );
}


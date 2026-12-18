const express = require("express");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

const authMiddleware = require("../middleware/authMiddleware");
const superAdminMiddleware = require("../middleware/superAdminMiddleware");



const router = express.Router();

// Generate last 7 calendar days in Indian time
const getLastSevenDays = () => {
    const timezone = "Asia/Kolkata";

    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const dateParts = Object.fromEntries(
        parts.map(part => [part.type, part.value])
    );

    const today = new Date(Date.UTC(
        Number(dateParts.year),
        Number(dateParts.month) - 1,
        Number(dateParts.day)
    ));

    return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(today);
        date.setUTCDate(today.getUTCDate() - (6 - index));

        return {
            key: date.toISOString().slice(0, 10),
            label: new Intl.DateTimeFormat("en-US", {
                weekday: "short",
                timeZone: "UTC"
            }).format(date)
        };
    });
};

// Dashboard statistics and analytics
router.get(
    "/dashboard-stats",
    authMiddleware,
    async (req, res) => {
        try {
            console.log("Dashboard user role:", req.user.role);
            if (!["admin", "superadmin"].includes(req.user.role)) {
                return res.status(403).json({
                    message: "Access denied"
                });
            }

            const [
                totalUsers,
                totalAdmins,
                totalProducts,
                totalOrders
            ] = await Promise.all([
                User.countDocuments({ role: "user" }),

                User.countDocuments({
                    role: { $in: ["admin", "superadmin"] }
                }),

                Product.countDocuments(),

                Order.countDocuments()
            ]);

            const days = getLastSevenDays();

            const firstDay = days[0].key;

            const lastDate = new Date(`${days[6].key}T00:00:00.000Z`);
            lastDate.setUTCDate(lastDate.getUTCDate() + 1);

            // Convert Indian calendar boundaries to UTC
            const startDate = new Date(`${firstDay}T00:00:00+05:30`);
            const endDate = new Date(
                `${lastDate.toISOString().slice(0, 10)}T00:00:00+05:30`
            );

            const groupByIndianDate = {
                $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt",
                    timezone: "Asia/Kolkata"
                }
            };

            const [orderAnalytics, userAnalytics] = await Promise.all([

                // Daily orders
                Order.aggregate([
                    {
                        $match: {
                            createdAt: {
                                $gte: startDate,
                                $lt: endDate
                            }
                        }
                    },
                    {
                        $group: {
                            _id: groupByIndianDate,
                            total: { $sum: 1 }
                        }
                    },
                    { $sort: { _id: 1 } }
                ]),

                // Daily customer registrations
                User.aggregate([
                    {
                        $match: {
                            role: "user",
                            createdAt: {
                                $gte: startDate,
                                $lt: endDate
                            }
                        }
                    },
                    {
                        $group: {
                            _id: groupByIndianDate,
                            total: { $sum: 1 }
                        }
                    },
                    { $sort: { _id: 1 } }
                ])
            ]);

            // Fill missing days with zero
            const formatChartData = (analytics) => {
                const values = new Map(
                    analytics.map(item => [item._id, item.total])
                );

                return days.map(day => ({
                    date: day.label,
                    total: values.get(day.key) || 0
                }));
            };

            res.status(200).json({
                success: true,

                stats: {
                    totalUsers,
                    totalAdmins,
                    totalProducts,
                    totalOrders
                },

                chartData: {
                    orders: formatChartData(orderAnalytics),
                    users: formatChartData(userAnalytics)
                }
            });

        } catch (error) {
            console.error("Dashboard statistics error:", error);

            res.status(500).json({
                message: "Failed to fetch dashboard statistics"
            });
        }
    }
);

// Create Admin - Super Admin only
router.post(
    "/create-admin",
    authMiddleware,
    superAdminMiddleware,
    async (req, res) => {
        try {
            const { name, email, phone, password } = req.body;

            if (!name || !email || !phone || !password) {
                return res.status(400).json({
                    message: "All fields are required"
                });
            }

            if (!/^[6-9]\d{9}$/.test(phone)) {
                return res.status(400).json({
                    message: "Enter a valid Indian mobile number"
                });
            }

            if (password.length < 8) {
                return res.status(400).json({
                    message: "Password must contain at least 8 characters"
                });
            }

            const existingUser = await User.findOne({
                $or: [
                    { email: email.toLowerCase() },
                    { phone }
                ]
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "Email or phone number already exists"
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const newAdmin = await User.create({
                name,
                email: email.toLowerCase(),
                phone,
                password: hashedPassword,
                role: "admin"
            });

            res.status(201).json({
                success: true,
                message: "Admin created successfully",
                admin: {
                    id: newAdmin._id,
                    name: newAdmin.name,
                    email: newAdmin.email,
                    phone: newAdmin.phone,
                    role: newAdmin.role
                }
            });

        } catch (error) {
            res.status(500).json({
                message: "Failed to create admin",
                error: error.message
            });
        }
    }
);

// Get all Admin accounts - Super Admin only
router.get(
    "/admins",
    authMiddleware,
    superAdminMiddleware,
    async (req, res) => {
        try {
            const admins = await User.find({
                role: "admin"
            }).select("-password");

            res.status(200).json({
                success: true,
                admins
            });

        } catch (error) {
            res.status(500).json({
                message: "Failed to fetch admins",
                error: error.message
            });
        }
    }
);

module.exports = router;

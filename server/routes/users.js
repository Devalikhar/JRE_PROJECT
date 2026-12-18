const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { sendAdminCredentials } = require("../utils/sendEmails");
const User = require("../models/User");
const mongoose = require("mongoose");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const superAdminMiddleware = require("../middleware/superAdminMiddleware");

// Validate MongoDB ID
const validateId = (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
            message: "Invalid user ID"
        });
    }
    next();
};

// ======================================
// GET USERS
// Admin: Customers only
// Superadmin: Customers + Admins
// ======================================

router.get(
  "/",
  authMiddleware,
  superAdminMiddleware,
  async (req, res) => {
    try {
      const users = await User.find({ role: "user" })
        .select("-password -emailOtpHash -resetPasswordOTP");

      res.json(users);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to fetch customers",
      });
    }
  }
);


// ======================================
// CREATE NEW ADMIN
// Superadmin only
// ======================================

router.post(
    "/create-admin",
    authMiddleware,
    superAdminMiddleware,
    async (req, res) => {
        let createdAdmin = null;

        try {
            const { name, email, phone } = req.body;

            // Validate required fields
            if (!name || !email || !phone) {
                return res.status(400).json({
                    message: "Name, email and phone are required"
                });
            }

            const normalizedEmail = email.trim().toLowerCase();

            // Validate phone number
            if (!/^[6-9]\d{9}$/.test(phone.trim())) {
                return res.status(400).json({
                    message: "Please enter a valid Indian mobile number"
                });
            }

            // Check whether email already exists
            const existingUser = await User.findOne({
                email: normalizedEmail
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "An account with this email already exists"
                });
            }

            // Generate temporary password
            const temporaryPassword = crypto
                .randomBytes(12)
                .toString("hex");

            // Hash password
            const hashedPassword = await bcrypt.hash(
                temporaryPassword,
                10
            );

            // Create admin account
            createdAdmin = await User.create({
                name: name.trim(),
                email: normalizedEmail,
                phone: phone.trim(),
                password: hashedPassword,
                role: "admin",
                isActive: true,
                isBlocked: false,
                isEmailVerified: true,
                mustChangePassword: true
            });

            // Send login credentials by email
            await sendAdminCredentials(
                normalizedEmail,
                name.trim(),
                temporaryPassword
            );

            res.status(201).json({
                success: true,
                message: "Admin created successfully. Login credentials sent by email."
            });

        } catch (error) {
            // Remove account if credential email fails
            if (createdAdmin) {
                await User.findByIdAndDelete(createdAdmin._id);
            }

            console.error("Create admin error:", error);

            if (error.code === 11000) {
                return res.status(409).json({
                    message: "Email or phone number already exists"
                });
            }

            res.status(500).json({
                message: "Failed to create admin"
            });
        }
    }
);

// GET ALL ADMINS - SUPERADMIN ONLY
router.get(
  "/admins",
  authMiddleware,
  superAdminMiddleware,
  async (req, res) => {
    try {
      const admins = await User.find({ role: "admin" })
        .select("-password -emailOtpHash -resetPasswordOTP");

      res.json(admins);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to fetch admins"
      });
    }
  }
);

// ======================================
// BLOCK CUSTOMER OR ADMIN
// Superadmin only
// ======================================

router.patch(
    "/:id/block",
    authMiddleware,
    superAdminMiddleware,
    validateId,
    async (req, res) => {
        try {
            const user = await User.findById(req.params.id);

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            if (!["user", "admin"].includes(user.role)) {
                return res.status(403).json({
                    message: "Superadmin accounts cannot be blocked"
                });
            }

            user.isActive = false;
            user.isBlocked = true;

            await user.save();

            res.status(200).json({
                message: "Account blocked successfully"
            });

        } catch (error) {
            res.status(500).json({
                message: "Failed to block account"
            });
        }
    }
);

// ======================================
// UNBLOCK CUSTOMER OR ADMIN
// Superadmin only
// ======================================

router.patch(
    "/:id/unblock",
    authMiddleware,
    superAdminMiddleware,
    validateId,
    async (req, res) => {
        try {
            const user = await User.findById(req.params.id);

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            if (!["user", "admin"].includes(user.role)) {
                return res.status(403).json({
                    message: "Superadmin accounts cannot be unblocked here"
                });
            }

            user.isActive = true;
            user.isBlocked = false;

            await user.save();

            res.status(200).json({
                message: "Account unblocked successfully"
            });

        } catch (error) {
            res.status(500).json({
                message: "Failed to unblock account"
            });
        }
    }
);

// ======================================
// PROMOTE CUSTOMER TO ADMIN
// Superadmin only
// ======================================

router.patch(
    "/:id/make-admin",
    authMiddleware,
    superAdminMiddleware,
    validateId,
    async (req, res) => {
        try {
            const user = await User.findById(req.params.id);

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            if (user.role !== "user") {
                return res.status(400).json({
                    message: "Only customers can be promoted"
                });
            }

            user.role = "admin";
            await user.save();

            res.status(200).json({
                message: "Customer promoted to admin successfully"
            });

        } catch (error) {
            res.status(500).json({
                message: "Failed to promote customer"
            });
        }
    }
);

// ======================================
// DEMOTE ADMIN TO CUSTOMER
// Superadmin only
// ======================================

router.patch(
    "/:id/make-customer",
    authMiddleware,
    superAdminMiddleware,
    validateId,
    async (req, res) => {
        try {
            const user = await User.findById(req.params.id);

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            if (user.role !== "admin") {
                return res.status(400).json({
                    message: "Only admins can be demoted"
                });
            }

            user.role = "user";
            await user.save();

            res.status(200).json({
                message: "Admin demoted to customer successfully"
            });

        } catch (error) {
            res.status(500).json({
                message: "Failed to demote admin"
            });
        }
    }
);

// ======================================
// DELETE CUSTOMER OR ADMIN
// Superadmin only
// ======================================

router.delete(
    "/:id",
    authMiddleware,
    superAdminMiddleware,
    validateId,
    async (req, res) => {
        try {
            const user = await User.findById(req.params.id);

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            if (!["user", "admin"].includes(user.role)) {
                return res.status(403).json({
                    message: "Superadmin accounts cannot be deleted"
                });
            }

            await User.findByIdAndDelete(req.params.id);

            res.status(200).json({
                message: "Account deleted successfully"
            });

        } catch (error) {
            res.status(500).json({
                message: "Failed to delete account"
            });
        }
    }
);

module.exports = router;

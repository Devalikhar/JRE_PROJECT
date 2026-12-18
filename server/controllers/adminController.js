const User = require("../models/User");
const crypto = require("crypto");

// Get all admins
exports.getAllAdmins = async (req, res) => {
  try {
    const admins = await User.find({
      role: { $in: [
        "super_admin",
        "product_manager",
        "order_manager",
        "support_admin",
        "finance_manager",
        "marketing_manager"
      ]}
    })
    .select("-password -emailOtpHash")
    .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      admins
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch admins"
    });
  }
};


// Create new admin
exports.createAdmin = async (req, res) => {
  try {
    const { name, email, phone, role } = req.body;

    const allowedRoles = [
      "product_manager",
      "order_manager",
      "support_admin",
      "finance_manager",
      "marketing_manager"
    ];

    if (!name || !email || !phone || !role) {
      return res.status(400).json({
        message: "All fields are required."
      });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid admin role."
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { phone }]
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email or phone number already exists."
      });
    }

    // Generate temporary password
    const temporaryPassword =
      crypto.randomBytes(12).toString("base64url");

    const newAdmin = await User.create({
      name,
      email,
      phone,
      password: temporaryPassword,
      role,
      isActive: true,
      mustChangePassword: true
    });

    res.status(201).json({
      success: true,
      message: "Admin created successfully.",

      // Display this password only once
      temporaryPassword,

      admin: {
        id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        phone: newAdmin.phone,
        role: newAdmin.role,
        isActive: newAdmin.isActive
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create admin",
      error: error.message
    });
  }
};


// Change admin role
exports.updateAdminRole = async (req, res) => {
  try {
    const { role } = req.body;

    const allowedRoles = [
      "product_manager",
      "order_manager",
      "support_admin",
      "finance_manager",
      "marketing_manager"
    ];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid role."
      });
    }

    const admin = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: { $ne: "super_admin" }
      },
      { role },
      { new: true, runValidators: true }
    ).select("-password");

    if (!admin) {
      return res.status(404).json({
        message: "Admin not found or cannot modify Super Admin."
      });
    }

    res.status(200).json({
      success: true,
      message: "Admin role updated.",
      admin
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update role."
    });
  }
};


// Activate or deactivate admin
exports.updateAdminStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "Valid status is required."
      });
    }

    const admin = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: { $ne: "super_admin" }
      },
      { isActive },
      { new: true }
    ).select("-password");

    if (!admin) {
      return res.status(404).json({
        message: "Admin not found or cannot modify Super Admin."
      });
    }

    res.status(200).json({
      success: true,
      message: "Admin status updated.",
      admin
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update admin status."
    });
  }
};
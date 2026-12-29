const DeliveryCenter = require("../models/DeliveryCenter");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");



exports.createDeliveryCenter = async (req, res) => {
  try {
    const {
      centerName,
      centerCode,
      address,
      city,
      state,
      pincode
    } = req.body;

    // Validate required fields
    if (
      !centerName ||
      !centerCode ||
      !address ||
      !city ||
      !state ||
      !pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    // Validate Indian PIN code
    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 6-digit PIN code."
      });
    }

    // Check duplicate center code
    const existingCenter = await DeliveryCenter.findOne({
      centerCode: centerCode.toUpperCase()
    });

    if (existingCenter) {
      return res.status(409).json({
        success: false,
        message: "Delivery center code already exists."
      });
    }

    // Create delivery center
    const center = await DeliveryCenter.create({
      centerName,
      centerCode: centerCode.toUpperCase(),
      address,
      city,
      state,
      pincode
    });

    res.status(201).json({
      success: true,
      message: "Delivery center created successfully.",
      center
    });

  } catch (error) {
    console.error("Create delivery center error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create delivery center."
    });
  }
};





exports.getAllDeliveryCenters = async (req, res) => {
  try {
    const centers = await DeliveryCenter.find()
      .populate("managerId", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      centers
    });

  } catch (error) {
    console.error("Get delivery centers error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch delivery centers."
    });
  }
};




exports.createDeliveryManager = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      deliveryCenterId
    } = req.body;

    if (!name || !email || !phone || !deliveryCenterId) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid Indian mobile number."
      });
    }

    // Check delivery center
    const center = await DeliveryCenter.findOne({
      _id: deliveryCenterId,
      isActive: true
    });

    if (!center) {
      return res.status(404).json({
        success: false,
        message: "Active delivery center not found."
      });
    }

    // Check duplicate email or phone
    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase().trim() },
        { phone }
      ]
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number already exists."
      });
    }

    // Generate temporary password
    const temporaryPassword =
      crypto.randomBytes(12).toString("base64url");

    const hashedPassword = await bcrypt.hash(
      temporaryPassword,
      10
    );

    // Create manager account
    const manager = await User.create({
      name,
      email: email.toLowerCase().trim(),
      phone,
      password: hashedPassword,
      role: "deliveryManager",
      deliveryCenterId: center._id,
      isActive: true,
      mustChangePassword: true
    });

    // Assign manager to center
    center.managerId = manager._id;
    await center.save();

    res.status(201).json({
      success: true,
      message: "Delivery manager created successfully.",
      temporaryPassword,
      manager: {
        id: manager._id,
        name: manager.name,
        email: manager.email,
        phone: manager.phone,
        role: manager.role,
        deliveryCenterId: manager.deliveryCenterId
      }
    });

  } catch (error) {
    console.error("Create delivery manager error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create delivery manager."
    });
  }
};

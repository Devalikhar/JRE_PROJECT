const mongoose = require("mongoose");
const Order = require("../models/Order");
const DeliveryCenter = require("../models/DeliveryCenter");
const User = require("../models/User");

// Assign an order to a delivery center
const assignOrderToDeliveryCenter = async (req, res) => {
  try {
    const { centerId } = req.body;
    const { orderId } = req.params;

    // Validate IDs
    if (
      !mongoose.Types.ObjectId.isValid(orderId) ||
      !mongoose.Types.ObjectId.isValid(centerId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID or delivery center ID.",
      });
    }

    // Find order
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    // Prevent assigning completed or cancelled orders
    if (["Delivered", "Cancelled", "Returned"].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: "Cannot assign a completed, cancelled, or returned order.",
      });
    }

    // Prevent duplicate assignment
    if (order.deliveryCenterId) {
      return res.status(400).json({
        success: false,
        message: "This order is already assigned to a delivery center.",
      });
    }

    // Find active delivery center
    const center = await DeliveryCenter.findOne({
      _id: centerId,
      isActive: true,
    });

    if (!center) {
      return res.status(404).json({
        success: false,
        message: "Active delivery center not found.",
      });
    }

    // Verify that the center has an active delivery manager
    const manager = await User.findOne({
      _id: center.managerId,
      role: "deliveryManager",
      isActive: true,
    });

    if (!manager) {
      return res.status(400).json({
        success: false,
        message: "This delivery center does not have an active delivery manager.",
      });
    }

    // Assign order
    order.deliveryCenterId = center._id;
    order.deliveryStatus = "Assigned to Center";
    order.status = "Processing";

    // Add tracking history
    order.trackingHistory.push({
      status: "Assigned to Center",
      note: `Order assigned to ${center.centerName}`,
      updatedBy: req.user._id,
      updatedAt: new Date(),
    });

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order assigned to delivery center successfully.",
      order,
    });
  } catch (error) {
    console.error("Assign order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to assign order.",
      error: error.message,
    });
  }
};

module.exports = {
  assignOrderToDeliveryCenter,
};
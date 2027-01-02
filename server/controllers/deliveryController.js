const Order = require("../models/Order");
const DeliveryCenter = require("../models/DeliveryCenter");
const User = require("../models/User");

// GET ORDERS ASSIGNED TO LOGGED-IN DELIVERY MANAGER
exports.getMyAssignedOrders = async (req, res) => {
  try {
    // Get the delivery center assigned to the logged-in manager
    const centerId = req.user.deliveryCenterId;

    if (!centerId) {
      return res.status(403).json({
        success: false,
        message: "No delivery center assigned to you",
      });
    }

    // Verify that this manager is assigned to an active center
    const center = await DeliveryCenter.findOne({
      _id: centerId,
      managerId: req.user._id,
      isActive: true,
    });

    if (!center) {
      return res.status(403).json({
        success: false,
        message: "Your delivery center is not active or assigned",
      });
    }

    // Fetch only orders assigned to this delivery center
    const orders = await Order.find({
      deliveryCenterId: center._id,
    })
      .populate("deliveryCenterId", "centerName centerCode city")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Assigned orders fetched successfully",
      center: {
        centerName: center.centerName,
        centerCode: center.centerCode,
        city: center.city,
      },
      totalOrders: orders.length,
      orders,
    });

  } catch (error) {
    console.error("Get assigned delivery orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch assigned orders",
      error: error.message,
    });
  }
};




// DELIVERY MANAGER: UPDATE DELIVERY STATUS

exports.updateDeliveryStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { deliveryStatus, note } = req.body;

    const allowedStatuses = [
      "Received at Center",
      "Out for Delivery",
      "Delivered",
      "Delivery Failed",
      "Returned",
    ];

    if (!allowedStatuses.includes(deliveryStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery status",
      });
    }

    // Verify delivery manager's assigned center
    const center = await DeliveryCenter.findOne({
      _id: req.user.deliveryCenterId,
      managerId: req.user._id,
      isActive: true,
    });

    if (!center) {
      return res.status(403).json({
        success: false,
        message: "Your delivery center is not active or assigned",
      });
    }

    // Find order assigned to this center
    const order = await Order.findOne({
      _id: orderId,
      deliveryCenterId: center._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found in your delivery center",
      });
    }

    // Valid delivery status transitions
    const statusTransitions = {
      "Assigned to Center": ["Received at Center"],
      "Received at Center": ["Out for Delivery"],
      "Out for Delivery": ["Delivered", "Delivery Failed"],
      "Delivery Failed": ["Out for Delivery", "Returned"],
      "Delivered": [],
      "Returned": [],
    };

    const currentStatus = order.deliveryStatus;

    if (
      !statusTransitions[currentStatus] ||
      !statusTransitions[currentStatus].includes(deliveryStatus)
    ) {
      return res.status(400).json({
        success: false,
        message: `Cannot change delivery status from ${currentStatus} to ${deliveryStatus}`,
      });
    }

    // Map delivery status to general order status
    const orderStatusMap = {
      "Received at Center": "Processing",
      "Out for Delivery": "Shipped",
      "Delivered": "Delivered",
      "Delivery Failed": "Shipped",
      "Returned": "Returned",
    };

    // Update order only if its previous delivery status is unchanged
    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: order._id,
        deliveryCenterId: center._id,
        deliveryStatus: currentStatus,
      },
      {
        $set: {
          deliveryStatus: deliveryStatus,
          status: orderStatusMap[deliveryStatus],
        },
        $push: {
          trackingHistory: {
            status: deliveryStatus,
            note:
              note?.trim() ||
              `Delivery status updated to ${deliveryStatus}`,
            updatedBy: req.user._id,
            updatedAt: new Date(),
          },
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedOrder) {
      return res.status(409).json({
        success: false,
        message: "Order status was changed by another request. Please refresh.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Delivery status updated successfully",
      order: updatedOrder,
    });

  } catch (error) {
    console.error("Update delivery status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update delivery status",
      error: error.message,
    });
  }
};





// DELIVERY MANAGER: GET MY PROFILE

exports.getMyDeliveryProfile = async (req, res) => {
  try {
    const manager = await User.findById(req.user._id)
      .select("name email phone role deliveryCenterId isActive createdAt")
      .populate(
        "deliveryCenterId",
        "centerName centerCode city"
      );

    if (!manager) {
      return res.status(404).json({
        success: false,
        message: "Delivery manager not found",
      });
    }

    if (manager.role !== "deliveryManager") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Delivery manager profile fetched successfully",
      manager,
    });

  } catch (error) {
    console.error("Get delivery manager profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch delivery manager profile",
    });
  }
};

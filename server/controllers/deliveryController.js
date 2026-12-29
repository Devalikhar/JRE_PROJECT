const Order = require("../models/Order");
const DeliveryCenter = require("../models/DeliveryCenter");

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

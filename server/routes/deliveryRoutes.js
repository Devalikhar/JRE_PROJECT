const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  getMyAssignedOrders,
  updateDeliveryStatus,
} = require("../controllers/deliveryController");

// DELIVERY MANAGER: GET MY ASSIGNED ORDERS
router.get(
  "/my-orders",
  authMiddleware,
  authorizeRoles("deliveryManager"),
  getMyAssignedOrders
);


// DELIVERY MANAGER: UPDATE DELIVERY STATUS
router.put(
  "/:orderId/update-status",
  authMiddleware,
  authorizeRoles("deliveryManager"),
  updateDeliveryStatus
);

module.exports = router;

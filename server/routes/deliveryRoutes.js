const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  getMyAssignedOrders,
} = require("../controllers/deliveryController");

// DELIVERY MANAGER: GET MY ASSIGNED ORDERS
router.get(
  "/my-orders",
  authMiddleware,
  authorizeRoles("deliveryManager"),
  getMyAssignedOrders
);

module.exports = router;

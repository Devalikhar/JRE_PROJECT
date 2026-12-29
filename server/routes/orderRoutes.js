const express = require("express");
const router = express.Router();

// Controllers
const {
  createOrder,
  getAllOrders,
  getMyOrders,
  updateOrderStatus,
  deleteOrder,
  assignDeliveryCenter
} = require("../controllers/orderController");

// Middlewares
const authMiddleware =
  require("../middleware/authMiddleware");

const adminMiddleware =
  require("../middleware/adminMiddleware");

const superAdminMiddleware =
  require("../middleware/superAdminMiddleware");

const authorizeRoles =
  require("../middleware/roleMiddleware");


// ======================================
// CUSTOMER ROUTES
// ======================================

// Only customers can place orders
router.post(
  "/",
  authMiddleware,
  authorizeRoles("user"),
  createOrder
);

// Customers can view their own orders
router.get(
  "/my-orders",
  authMiddleware,
  authorizeRoles("user"),
  getMyOrders
);


// ======================================
// ADMIN + SUPERADMIN ROUTES
// ======================================

// View all orders
router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  getAllOrders
);

// Update order status
router.put(
  "/:id/status",
  authMiddleware,
  adminMiddleware,
  updateOrderStatus
);


// Assign order to delivery center
router.put(
  "/:id/assign-center",
  authMiddleware,
  adminMiddleware,
  assignDeliveryCenter
);

// ======================================
// SUPERADMIN ONLY ROUTES
// ======================================

// Delete order
router.delete(
  "/:id",
  authMiddleware,
  superAdminMiddleware,
  deleteOrder
);


module.exports = router;

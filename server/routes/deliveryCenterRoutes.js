
const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const superAdminMiddleware = require("../middleware/superAdminMiddleware");

const {
  createDeliveryCenter,
  getAllDeliveryCenters,
  createDeliveryManager
} = require("../controllers/deliveryCenterController");

// Create delivery center
router.post(
  "/",
  authMiddleware,
  superAdminMiddleware,
  createDeliveryCenter
);

// Get all delivery centers
router.get(
  "/",
  authMiddleware,
  superAdminMiddleware,
  getAllDeliveryCenters
);

// Create delivery manager
router.post(
  "/create-manager",
  authMiddleware,
  superAdminMiddleware,
  createDeliveryManager
);

module.exports = router;

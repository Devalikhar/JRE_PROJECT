
const express = require("express");
const router = express.Router();

const {
  createCheckoutSession,
  cancelCheckoutSession
} = require("../controllers/paymentController");

const authMiddleware = require("../middleware/authMiddleware");

// Create Stripe Checkout Session
router.post(
  "/create-checkout-session",
  authMiddleware,
  createCheckoutSession
);

// Cancel Stripe Checkout Session
router.post(
  "/cancel-checkout-session",
  authMiddleware,
  cancelCheckoutSession
);

module.exports = router;

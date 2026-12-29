const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const userRoutes = require("./routes/users");
const paymentRoutes = require("./routes/paymentRoutes");

const {
  stripeWebhook
} = require("./controllers/paymentController");


const deliveryCenterRoutes = require("./routes/deliveryCenterRoutes");

const deliveryRoutes = require("./routes/deliveryRoutes");

const app = express();

app.use(cors());

// Stripe webhook must come BEFORE express.json()
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook
);

// Normal JSON middleware
app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/users", userRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin",adminRoutes);
app.use("/api/delivery-centers",deliveryCenterRoutes);
app.use("/api/delivery", deliveryRoutes);

connectDB();

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

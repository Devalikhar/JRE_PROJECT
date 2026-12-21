const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },

    customer: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, default: "" },
      address: { type: String, required: true },
    },

    items: [
      {
        productId: {
//           type: mongoose.Schema.Types.ObjectId,
//           ref: "Product",
             type: String,
             default: ""
        },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
        image: { type: String, default: "" },
      },
    ],

    totalAmount: {
      type: Number,
      required: true,
    },

    paymentMethod: {
      type: String,
      default: "Cash on Delivery",
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed"],
      default: "Pending",
    },

    status: {
      type: String,
      enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },
    stripeSessionId: {
    type: String,
    default: "",
    },
    stripePaymentIntentId: {
    type: String,
    default: "",
    },
  },
  
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);

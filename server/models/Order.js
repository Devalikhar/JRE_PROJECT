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
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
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


    // NEW: Delivery center assigned to this order
    deliveryCenterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DeliveryCenter",
      default: null,
    },

    // NEW: Separate delivery progress
    deliveryStatus: {
      type: String,
      enum: [
        "Not Assigned",
        "Assigned to Center",
        "Received at Center",
        "Out for Delivery",
        "Delivered",
        "Delivery Failed",
        "Returned",
      ],
      default: "Not Assigned",
    },

    // NEW: Complete delivery tracking history
    trackingHistory: [
      {
        status: {
          type: String,
          required: true,
        },

        note: {
          type: String,
          default: "",
        },

        updatedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },

        updatedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
   


    status: {
      type: String,
      enum: [
        "Pending",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled",
        "Returned",
      ],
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
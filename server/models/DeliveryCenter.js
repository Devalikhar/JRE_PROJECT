const mongoose = require("mongoose");

const deliveryCenterSchema = new mongoose.Schema({

  centerName: {
    type: String,
    required: true,
    trim: true
  },

  centerCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },

  address: {
    type: String,
    required: true
  },

  city: {
    type: String,
    required: true
  },

  state: {
    type: String,
    required: true
  },

  pincode: {
    type: String,
    required: true
  },

  managerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },

  isActive: {
    type: Boolean,
    default: true
  }

}, { timestamps: true });

module.exports = mongoose.model(
  "DeliveryCenter",
  deliveryCenterSchema
);

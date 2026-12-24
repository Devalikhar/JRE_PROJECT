
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    // legacyId: {
    //   type: Number,
    //   unique: true,
    //   sparse: true
    // },
    name: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      required: true
    },
     subcategory: {
      type: String,
      default: ""
    },


    price: {
      type: Number,
      required: true,
      min: 0
    },

    stock: {
      type: Number,
      required: true,
      default: 0
    },

    image: {
      type: [String],
      default:[],
      // required: true
    },

    description: {
      type: String,
      required: true
    },

    specifications: {
      type: String,
      default: ""
    },

    featured: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Product", productSchema);

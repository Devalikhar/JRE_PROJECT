const express = require("express");
const router = express.Router();

// Controllers
const {
  addProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
} = require("../controllers/productController");

// Middlewares
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// PUBLIC ROUTES
// Anyone can view products
router.get("/", getProducts);
router.get("/:id", getProductById);

// PROTECTED ADMIN ROUTES
// Only logged-in admins can manage products
router.post("/", authMiddleware, adminMiddleware, addProduct);
router.put("/:id", authMiddleware, adminMiddleware, updateProduct);
router.delete("/:id", authMiddleware, adminMiddleware, deleteProduct);

module.exports = router;

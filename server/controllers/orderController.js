const Order = require("../models/Order");
const Product = require("../models/Product");
const mongoose = require("mongoose");
const DeliveryCenter = require("../models/DeliveryCenter");

exports.createOrder = async (req, res) => {

  console.log("Create order request received!");

  const session = await mongoose.startSession();

  try {
    // Get data from frontend
    const { customer, items, totalAmount } = req.body;

    // Validate customer
    if (
      !customer ||
      !customer.name ||
      !customer.email ||
      !customer.address
    ) {
      return res.status(400).json({
        message: "Customer details are required",
      });
    }

    // Validate items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "No products selected",
      });
    }

    let createdOrder;

    // Start MongoDB transaction
    await session.withTransaction(async () => {

      // 1. Deduct product stock
      for (const item of items) {
        const productId = String(item.productId || "");
        const quantity = Number(item.quantity);

        if (!Number.isInteger(quantity) || quantity <= 0) {
          throw new Error(`Invalid quantity for ${item.name}`);
        }

        // Skip static products with numeric IDs
        if (!mongoose.Types.ObjectId.isValid(productId)) {
          console.log(`Skipping static product: ${item.name}`);
          continue;
        }

        // Find MongoDB product
        const product = await Product.findById(productId).session(session);

        if (!product) {
          throw new Error(`Product not found: ${item.name}`);
        }

        // Check available stock
        if (product.stock < quantity) {
          throw new Error(
            `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${quantity}`
          );
        }

        // Update stock
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: productId,
            stock: { $gte: quantity },
          },
          {
            $inc: { stock: -quantity },
          },
          {
            returnDocument: "after",
            session,
          }
        );

        if (!updatedProduct) {
          throw new Error(`Stock update failed for ${product.name}`);
        }

        console.log(
          `${updatedProduct.name}: Remaining stock = ${updatedProduct.stock}`
        );
      }

      // 2. Create order only once
      const orders = await Order.create(
        [
          {
            userId: req.user._id,
            orderNumber: "JRE" + Date.now(),
            customer,
            items,
            totalAmount,
            paymentMethod: "Cash on Delivery",
            paymentStatus: "Pending",
            status: "Pending",
          },
        ],
        { session }
      );

      createdOrder = orders[0];
    });

    // 3. Send success response
    return res.status(201).json({
      message: "Order placed successfully",
      order: createdOrder,
    });

  } catch (error) {
    console.error("Create order error:", error);

    return res.status(400).json({
      message: error.message || "Order creation failed",
    });

  } finally {
    await session.endSession();
  }
};


 // GET ALL ORDERS
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
};

// UPDATE ORDER STATUS
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json({
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update order",
      error: error.message,
    });
  }
};

// // DELETE ORDER
exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json({
      message: "Order deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete order",
      error: error.message,
    });
  }
};



// GET ORDERS OF LOGGED-IN USER
exports.getMyOrders = async (req, res) => {
  try {
    // Get page and limit from URL
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(req.query.limit) || 5)
    );

     // Calculate how many documents to skip
    const skip = (page - 1) * limit;

     // Find only this user's orders
    const filter = { userId: req.user._id };

     // Fetch orders and total count in parallel
    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Order.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      orders,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalOrders / limit),
        totalOrders,
        limit,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
};




// ASSIGN ORDER TO DELIVERY CENTER
exports.assignDeliveryCenter = async (req, res) => {
  try {
    const { deliveryCenterId } = req.body;
    const { id } = req.params;

    // 1. Validate IDs
    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(deliveryCenterId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID or delivery center ID",
      });
    }

    // 2. Find order
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // 3. Prevent assignment of completed or cancelled orders
    if (["Delivered", "Cancelled"].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: "Cannot assign a delivered or cancelled order",
      });
    }

    // 4. Find active delivery center
    const center = await DeliveryCenter.findOne({
      _id: deliveryCenterId,
      isActive: true,
    });

    if (!center) {
      return res.status(404).json({
        success: false,
        message: "Active delivery center not found",
      });
    }

    // 5. Assign center to order
    order.deliveryCenterId = center._id;
    order.deliveryStatus = "Assigned to Center";

    // 6. Add tracking history
    order.trackingHistory.push({
      status: "Assigned to Center",
      note: `Order assigned to ${center.centerName}`,
      updatedBy: req.user._id,
      updatedAt: new Date(),
    });

    // 7. Save order
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order assigned to delivery center successfully",
      order,
    });

  } catch (error) {
    console.error("Assign delivery center error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to assign delivery center",
      error: error.message,
    });
  }
};

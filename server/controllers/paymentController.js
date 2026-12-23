const stripe = require("../config/stripe");
const Order = require("../models/Order");
const Product = require("../models/Product");
const StripeEvent = require("../models/StripeEvent");
const mongoose = require("mongoose");

exports.createCheckoutSession = async (req, res) => {
  const reservedProducts = [];
  let createdOrder = null;

  try {
    const { customer, items } = req.body;

    // 1. Validate customer details
    if (
      !customer?.name ||
      !customer?.email ||
      !customer?.address
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all customer details."
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty."
      });
    }

    // 2. Combine duplicate products in the cart
    const productQuantities = new Map();

    for (const item of items) {


      console.log("RECEIVED ITEM:", item);

console.log("PRODUCT ID:", item.productId);
console.log("QUANTITY:", item.quantity);

console.log(
  "VALID OBJECT ID:",
  mongoose.Types.ObjectId.isValid(
    String(item.productId || "")
  )
);

console.log(
  "VALID QUANTITY:",
  Number.isInteger(Number(item.quantity)) &&
  Number(item.quantity) > 0
);
      
      const productId = String(item.productId || "");
      const quantity = Number(item.quantity);

      if (
        !mongoose.Types.ObjectId.isValid(productId) ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        throw new Error("Invalid product or quantity.");
      }

      productQuantities.set(
        productId,
        (productQuantities.get(productId) || 0) + quantity
      );
    }


    // 3. Fetch products and calculate prices from MongoDB
    const orderItems = [];
    const stripeLineItems = [];

    for (const [productId, quantity] of productQuantities) {
      const product = await Product.findById(productId);

      if (!product) {
        throw new Error("A product in your cart no longer exists.");
      }

      if (product.stock < quantity) {
        throw new Error(
          `Insufficient stock for ${product.name}.`
        );
      }

      orderItems.push({
        productId: product._id.toString(),
        name: product.name,
        price: product.price,
        quantity,
        image: product.image?.[0] || ""
      });

      stripeLineItems.push({
        price_data: {
          currency: "inr",
          product_data: {
            name: product.name
          },
          unit_amount: Math.round(product.price * 100)
        },
        quantity
      });
    }

    // 4. Calculate the total on the backend
    const totalAmount = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    // 5. Reserve stock so two customers cannot buy
    // the same remaining stock simultaneously
    for (const item of orderItems) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          stock: { $gte: item.quantity }
        },
        {
          $inc: { stock: -item.quantity }
        },
        { new: true }
      );

      if (!updatedProduct) {
        throw new Error(
          `Insufficient stock for ${item.name}. Please try again.`
        );
      }

      reservedProducts.push({
        productId: item.productId,
        quantity: item.quantity
      });
    }

    // 6. Create a pending order in MongoDB
    const order = await Order.create({
      userId: req.user._id,
      orderNumber: "JRE" + Date.now(),
      customer,
      items: orderItems,
      totalAmount,
      paymentMethod: "Stripe",
      paymentStatus: "Pending",
      status: "Pending"
    });

    createdOrder = order;

    // 7. Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: stripeLineItems,
      customer_email: customer.email,

      metadata: {
        orderId: order._id.toString()
      },

      success_url:
        `${process.env.FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,

      cancel_url:
  `${process.env.FRONTEND_URL}/payment-cancel?orderId=${order._id}`
    });


    console.log("STRIPE SESSION ID:", session.id);
console.log("STRIPE CANCEL URL:", session.cancel_url);
console.log("STRIPE SUCCESS URL:", session.success_url);

    // 8. Save Stripe session ID in MongoDB
    order.stripeSessionId = session.id;
    await order.save();

    // 9. Send checkout URL to React
    return res.status(200).json({
      success: true,
      message: "Stripe checkout session created.",
      checkoutUrl: session.url,
      orderId: order._id
    });

  } catch (error) {
    console.error("STRIPE CHECKOUT ERROR:", error);

    // Restore reserved stock if checkout creation fails
    for (const item of reservedProducts) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: item.quantity } }
      );
    }

    // Remove the pending order if checkout creation failed
    if (createdOrder) {
      await Order.findByIdAndDelete(createdOrder._id);
    }

    return res.status(error.message.includes("Insufficient stock") ? 409 : 500).json({
      success: false,
      message: error.message || "Unable to create Stripe checkout."
    });
  }
};







exports.cancelCheckoutSession = async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      userId: req.user._id,
      paymentMethod: "Stripe",
      paymentStatus: "Pending",
      status: "Pending"
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Pending order not found."
      });
    }

    if (!order.stripeSessionId) {
      return res.status(400).json({
        success: false,
        message: "Stripe session not found."
      });
    }

    // Expire the Stripe Checkout Session.
    // Stripe will send checkout.session.expired to your webhook.
    const session = await stripe.checkout.sessions.expire(
      order.stripeSessionId
    );

    return res.status(200).json({
      success: true,
      message: "Checkout session cancelled.",
      sessionStatus: session.status
    });

  } catch (error) {
    console.error("CANCEL CHECKOUT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to cancel checkout session."
    });
  }
};



exports.stripeWebhook = async (req, res) => {
  const signature = req.headers["stripe-signature"];
  let event;

  // 1. Verify Stripe signature
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    console.error("STRIPE WEBHOOK SIGNATURE ERROR:", error.message);
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {

      // 2. Check whether this event was already processed
      const existingEvent = await StripeEvent.findOne({
        eventId: event.id
      }).session(session);

      if (existingEvent) {
        console.log("Duplicate Stripe event:", event.id);
        return;
      }

      // 3. Handle successful payment
      if (event.type === "checkout.session.completed") {
        const checkoutSession = event.data.object;

        if (checkoutSession.payment_status === "paid") {
          const order = await Order.findOne({
            _id: checkoutSession.metadata?.orderId,
            stripeSessionId: checkoutSession.id
          }).session(session);

          if (order && order.paymentStatus === "Pending") {
            order.paymentStatus = "Paid";
            order.status = "Processing";
            order.stripePaymentIntentId =
              checkoutSession.payment_intent || "";

            await order.save({ session });

            console.log(
              `JRE Order ${order.orderNumber} payment successful.`
            );
          }
        }
      }

      // 4. Handle expired or failed payment sessions
      if (
        event.type === "checkout.session.expired" ||
        event.type === "checkout.session.async_payment_failed"
      ) {
        const checkoutSession = event.data.object;

        const order = await Order.findOneAndUpdate(
          {
            _id: checkoutSession.metadata?.orderId,
            stripeSessionId: checkoutSession.id,
            paymentStatus: "Pending",
            status: "Pending"
          },
          {
            $set: {
              paymentStatus: "Failed",
              status: "Cancelled"
            }
          },
          {
            session,
            returnDocument: "after"
          }
        );

        if (order) {
          // 5. Restore stock inside the same transaction
          for (const item of order.items) {
            await Product.findByIdAndUpdate(
              item.productId,
              {
                $inc: { stock: item.quantity }
              },
              { session }
            );
          }

          console.log(
            `Stock restored for order ${order.orderNumber}`
          );
        }
      }

      // 6. Record event only after successful processing
      await StripeEvent.create(
        [{
          eventId: event.id,
          eventType: event.type
        }],
        { session }
      );
    });

    return res.status(200).json({ received: true });

  } catch (error) {
    // A concurrent duplicate may hit the unique eventId index
    if (error.code === 11000) {
      console.log("Duplicate Stripe event ignored:", event.id);
      return res.status(200).json({ received: true });
    }

    console.error("STRIPE WEBHOOK PROCESSING ERROR:", error);

    return res.status(500).json({ received: false });

  } finally {
    await session.endSession();
  }
};








exports.resumeCheckoutSession = async (req, res) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findOne({
      _id: orderId,
      userId: req.user._id,
      paymentMethod: "Stripe",
      paymentStatus: "Pending",
      status: "Pending"
    });

    if (!order || !order.stripeSessionId) {
      return res.status(404).json({
        message: "Pending payment session not found."
      });
    }

    // Retrieve the existing Stripe session
    const checkoutSession =
      await stripe.checkout.sessions.retrieve(
        order.stripeSessionId
      );

    // Only reopen an unpaid, active session
    if (
      checkoutSession.status !== "open" ||
      checkoutSession.payment_status === "paid" ||
      !checkoutSession.url
    ) {
      return res.status(400).json({
        message: "This payment session is no longer available."
      });
    }

    return res.status(200).json({
      checkoutUrl: checkoutSession.url
    });

  } catch (error) {
    console.error("RESUME CHECKOUT ERROR:", error);

    return res.status(500).json({
      message: "Unable to reopen payment session."
    });
  }
};




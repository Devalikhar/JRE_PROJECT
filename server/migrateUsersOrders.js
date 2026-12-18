const mongoose = require("mongoose");
require("dotenv").config();

const migrateUsersOrders = async () => {
  let sourceConnection;
  let targetConnection;

  try {
    // Connect to both databases
    sourceConnection = await mongoose
      .createConnection(process.env.SOURCE_MONGO_URI)
      .asPromise();

    targetConnection = await mongoose
      .createConnection(process.env.MONGO_URI)
      .asPromise();

    const sourceDB = sourceConnection.db;
    const targetDB = targetConnection.db;

    console.log("Source database:", sourceDB.databaseName);
    console.log("Target database:", targetDB.databaseName);

    if (
      sourceDB.databaseName !== "test" ||
      targetDB.databaseName !== "jaanta_raja_enterprises"
    ) {
      throw new Error("Database names do not match.");
    }

    // Read source and target data
    const sourceUsers = await sourceDB.collection("users").find({}).toArray();
    const sourceOrders = await sourceDB.collection("orders").find({}).toArray();

    const targetUsers = await targetDB.collection("users").find({}).toArray();
    const targetOrders = await targetDB.collection("orders").find({}).toArray();

    console.log("Users in TEST:", sourceUsers.length);
    console.log("Orders in TEST:", sourceOrders.length);

    // Check user email conflicts
    const targetEmails = new Map(
      targetUsers.map(user => [
        user.email.trim().toLowerCase(),
        user._id.toString()
      ])
    );

    for (const user of sourceUsers) {
      const existingId = targetEmails.get(user.email.trim().toLowerCase());

      if (existingId && existingId !== user._id.toString()) {
        throw new Error(`Email conflict: ${user.email}`);
      }
    }

    // Copy users that are not already present
    const targetUserIds = new Set(
      targetUsers.map(user => user._id.toString())
    );

    const newUsers = sourceUsers.filter(
      user => !targetUserIds.has(user._id.toString())
    );

    if (newUsers.length > 0) {
      await targetDB.collection("users").insertMany(newUsers);
    }

    console.log("Users copied:", newUsers.length);

    // Map source users by email
    const usersByEmail = new Map(
      sourceUsers.map(user => [
        user.email.trim().toLowerCase(),
        user._id
      ])
    );

    // Restore missing userId in old orders
    for (const order of sourceOrders) {
      if (!order.userId) {
        const email = order.customer?.email?.trim().toLowerCase();
        const matchingUserId = usersByEmail.get(email);

        if (matchingUserId) {
          order.userId = matchingUserId;

          console.log(
            `Linked order ${order.orderNumber} to ${email}`
          );
        }
      }
    }

    // Verify user references
    const allTargetUsers = await targetDB
      .collection("users")
      .find({}, { projection: { _id: 1 } })
      .toArray();

    const allUserIds = new Set(
      allTargetUsers.map(user => user._id.toString())
    );

    const missingUserOrders = sourceOrders.filter(
      order =>
        !order.userId ||
        !allUserIds.has(order.userId.toString())
    );

    if (missingUserOrders.length > 0) {
      throw new Error(
        `${missingUserOrders.length} orders have invalid user references.`
      );
    }

    // Check order number conflicts
    const targetOrderNumbers = new Map(
      targetOrders.map(order => [
        order.orderNumber,
        order._id.toString()
      ])
    );

    for (const order of sourceOrders) {
      const existingId = targetOrderNumbers.get(order.orderNumber);

      if (existingId && existingId !== order._id.toString()) {
        throw new Error(
          `Order number conflict: ${order.orderNumber}`
        );
      }
    }

    // Find orders that are not already in JRE
    const targetOrderIds = new Set(
      targetOrders.map(order => order._id.toString())
    );

    const newOrders = sourceOrders.filter(
      order => !targetOrderIds.has(order._id.toString())
    );

    // IMPORTANT: Insert orders into JRE
    if (newOrders.length > 0) {
      const result = await targetDB
        .collection("orders")
        .insertMany(newOrders);

      console.log("Orders inserted:", result.insertedCount);
    } else {
      console.log("No new orders to insert.");
    }

    // Final verification
    const finalUsers = await targetDB
      .collection("users")
      .countDocuments();

    const finalOrders = await targetDB
      .collection("orders")
      .countDocuments();

    console.log("--------------------------");
    console.log("Final JRE users:", finalUsers);
    console.log("Final JRE orders:", finalOrders);
    console.log("Migration completed successfully!");

  } catch (error) {
    console.error("Migration stopped:", error.message);
  } finally {
    if (sourceConnection) await sourceConnection.close();
    if (targetConnection) await targetConnection.close();
  }
};

migrateUsersOrders();

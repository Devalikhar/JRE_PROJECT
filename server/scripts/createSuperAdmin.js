require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");

const createSuperAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "your-email@example.com";

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      console.log("This email already exists.");
      return;
    }

    await User.create({
      name: "JRE Super Admin",
      email,
      phone: "9999999999",
      password: process.env.SUPER_ADMIN_PASSWORD,
      role: "super_admin",
      isActive: true,
      mustChangePassword: false
    });

    console.log("Super Admin created successfully.");
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
};

createSuperAdmin();
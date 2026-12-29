const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const {sendOTPEmail} = require("../utils/sendEmails");

// Generate 6-digit OTP
const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Hash OTP before saving in database
const hashOTP = (otp) => {
  return crypto.createHash("sha256").update(otp).digest("hex");
};

// Create and send OTP
const createAndSendOTP = async (user, purpose) => {
  const otp = generateOTP();

  user.emailOtpHash = hashOTP(otp);
  user.emailOtpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
  user.emailOtpPurpose = purpose;
  user.emailOtpAttempts = 0;

  await user.save();

  try {
    await sendOTPEmail(user.email, otp, purpose);
    console.log("OTP email sent successfully");
  } catch (error) {
    console.error("EMAIL SENDING ERROR:", error.message);

    user.emailOtpHash = null;
    user.emailOtpExpiresAt = null;
    user.emailOtpPurpose = null;
    user.emailOtpAttempts = 0;

    await user.save();

    throw error;
  }
};

// ================= SIGNUP =================

const signup = async (req, res) => {
  try {
    console.log("SIGNUP FUNCTION CALLED!");

    const { name, email, phone, password } = req.body;

    console.log("SIGNUP DATA RECEIVED");

    // Validate fields
    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Validate phone
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        message: "Enter a valid 10 digit mobile number",
      });
    }

    // Validate password
    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    console.log("PASSWORD HASHED");

    // Check existing email
    let existingUser = await User.findOne({
      email: normalizedEmail,
    });

    // If user already exists
    if (existingUser) {

      // Verified account cannot signup again
      if (existingUser.isEmailVerified) {
        return res.status(409).json({
          message: "Email already registered. Please login.",
        });
      }

      // Update existing unverified account
      existingUser.name = name.trim();
      existingUser.phone = phone;
      existingUser.password = hashedPassword;

      await existingUser.save();

      console.log("EXISTING UNVERIFIED USER UPDATED");

      // Send fresh OTP
      await createAndSendOTP(existingUser, "signup");

      return res.status(200).json({
        message: "New OTP sent successfully",
        requiresOTP: true,
        purpose: "signup",
        email: existingUser.email,
      });
    }

    // Create new user
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      role: "user",
      isEmailVerified: false,
    });

    console.log("NEW USER CREATED:", user._id);

    // Send signup OTP
    await createAndSendOTP(user, "signup");

    return res.status(201).json({
      message: "OTP sent to your email. Please verify your account.",
      requiresOTP: true,
      purpose: "signup",
      email: user.email,
    });

  } catch (error) {
    console.error("SIGNUP ERROR:", error);

    return res.status(500).json({
      message: "Unable to complete signup or send OTP",
      error: error.message,
    });
  }
};

// ================= LOGIN =================

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const purpose = user.isEmailVerified ? "login" : "signup";

    if (!user.isActive) {
        return res.status(403).json({
        message: "Your account has been deactivated."
      });
    }

    await createAndSendOTP(user, purpose);

    return res.status(200).json({
      message: "OTP sent to your registered email",
      requiresOTP: true,
      purpose,
      email: user.email,
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      message: "Unable to send login OTP",
      error: error.message,
    });
  }
};

// ================= VERIFY OTP =================

const verifyOTP = async (req, res) => {
  try {
    const { email, otp, purpose } = req.body;

    if (!email || !otp || !purpose) {
      return res.status(400).json({
        message: "Email, OTP and purpose are required",
      });
    }

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        message: "Enter a valid 6-digit OTP",
      });
    }

    if (!["signup", "login"].includes(purpose)) {
      return res.status(400).json({
        message: "Invalid OTP purpose",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (purpose === "signup" && user.isEmailVerified) {
      return res.status(400).json({
        message: "Email is already verified",
      });
    }

    if (!user.emailOtpHash || user.emailOtpPurpose !== purpose) {
      return res.status(400).json({
        message: "No valid OTP found. Request a new OTP.",
      });
    }

    if (
      !user.emailOtpExpiresAt ||
      user.emailOtpExpiresAt.getTime() < Date.now()
    ) {
      return res.status(400).json({
        message: "OTP expired. Please request a new OTP.",
      });
    }

    if (user.emailOtpAttempts >= 5) {
      return res.status(429).json({
        message: "Too many incorrect attempts. Request a new OTP.",
      });
    }

    if (hashOTP(String(otp)) !== user.emailOtpHash) {
      user.emailOtpAttempts += 1;
      await user.save();

      return res.status(400).json({
        message: "Incorrect OTP",
      });
    }

    // Clear OTP data
    user.emailOtpHash = null;
    user.emailOtpExpiresAt = null;
    user.emailOtpPurpose = null;
    user.emailOtpAttempts = 0;

    // Signup verification
    if (purpose === "signup") {
      user.isEmailVerified = true;
      await user.save();

      return res.status(200).json({
        message: "Email verified successfully. Please login.",
        verified: true,
      });
    }

    // Login verification
    await user.save();

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      role: user.role,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        mustChangePassword: user.mustChangePassword

      },
    });

  } catch (error) {
    console.error("OTP VERIFICATION ERROR:", error);

    return res.status(500).json({
      message: "OTP verification failed",
      error: error.message,
    });
  }
};


//Forgot Password
const forgotPassword = async(req,res)=>{
  try{
    const { email } = req.body;

    if (!email){
      return res.status(400).json({
        message: "Email is required",
      });
    }
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });
    if(!user){
      return res.status(200).json({
        message:"If the email exits, an OTP has been sent."
      });
    }

    const otp = crypto.randomInt(100000,1000000).toString();

    const hashedOTP = await bcrypt.hash(otp,10);
    user.set("resetPasswordOTP", hashedOTP);

user.set(
  "resetPasswordOTPExpiry",
  new Date(Date.now() + 5 * 60 * 1000)
);

user.set("resetPasswordVerified", false);

await user.save();

console.log("OTP SAVED:", !!user.resetPasswordOTP);
console.log("OTP EXPIRY:", user.resetPasswordOTPExpiry);

    await sendOTPEmail(user.email,otp,"forgot");

    return res.status(200).json({
      message:"If the email exists, an OTP has been sent.",
    });
  }catch(error){
    console.error("Forgot password error:",error);

    return res.status(500).json({
      message:"Something went Wrong. Please try again.",
    });
  }
};

//Reset Otp
const verifyResetOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    console.log("EMAIL RECEIVED:", email);
    console.log("OTP RECEIVED:", otp);

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    console.log("USER FOUND:", !!user);

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    console.log("OTP HASH EXISTS:", !!user.resetPasswordOTP);
    console.log("OTP EXPIRY:", user.resetPasswordOTPExpiry);
    console.log("CURRENT TIME:", new Date());

    if (!user.resetPasswordOTP) {
      return res.status(400).json({
        message: "OTP not found in database",
      });
    }

    if (
      !user.resetPasswordOTPExpiry ||
      Date.now() > new Date(user.resetPasswordOTPExpiry).getTime()
    ) {
      return res.status(400).json({
        message: "OTP expired",
      });
    }

    const isMatch = await bcrypt.compare(
      String(otp),
      user.resetPasswordOTP
    );

    console.log("OTP MATCH:", isMatch);

    if (!isMatch) {
      return res.status(400).json({
        message: "Incorrect OTP",
      });
    }

    user.resetPasswordVerified = true;
    await user.save();

    return res.status(200).json({
      message: "OTP verified successfully",
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};


// ================= RESET PASSWORD =================

const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({
        message: "Email and new password are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid password reset request",
      });
    }

    // Check whether OTP was verified
    if (!user.resetPasswordVerified) {
      return res.status(400).json({
        message: "Please verify OTP first",
      });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    user.password = hashedPassword;

    // Clear reset OTP data
    user.resetPasswordOTP = null;
    user.resetPasswordOTPExpiry = null;
    user.resetPasswordVerified = false;

    await user.save();

    return res.status(200).json({
      message: "Password reset successfully",
    });

  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};



// ================= GET USER PROFILE =================

const getProfile = async (req, res) => {
  try {
    // User is identified by the JWT authentication middleware
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile fetched successfully",
      user,
    });

  } catch (error) {
    console.error("GET PROFILE ERROR:", error);

    return res.status(500).json({
      message: "Unable to fetch profile",
    });
  }
};


// ================= UPDATE USER PROFILE =================

const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        message: "Name and phone are required",
      });
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        message: "Enter a valid 10 digit mobile number",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.name = name.trim();
    user.phone = phone;

    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error);

    return res.status(500).json({
      message: "Unable to update profile",
    });
  }
};


// Export all functions

const changeTemporaryPassword = async (req, res) => {
  
   try {
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters."
      });
    }

    const user = await User.findById(req.user._id);

    if (!user || !user.mustChangePassword) {
      return res.status(400).json({
        message: "Password change is not required."
      });
    }

    // Hash the new password
    user.password = await bcrypt.hash(newPassword, 10);

    user.mustChangePassword = false;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully."
    });

  } catch (error) {
    console.error("TEMPORARY PASSWORD ERROR:", error);

    return res.status(500).json({
      message: "Failed to change password."
    });
  }
};


module.exports = {
  signup,
  login,
  verifyOTP,
  forgotPassword, 
  verifyResetOTP,
  resetPassword,
  getProfile,
  updateProfile,
  changeTemporaryPassword,
};
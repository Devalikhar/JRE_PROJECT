const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "No token provided"
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = await User.findById(decoded.id)
      .select("-password -emailOtpHash");

    if (!user) {
      return res.status(401).json({
        message: "User not found"
      });
    }

    // Check account status
    if (user.isActive === false) {
      return res.status(403).json({
        message: "Your account has been deactivated."
      });
    }

    // Require temporary password change
    const isPasswordChangeRoute =
      req.method === "POST" &&
      req.originalUrl.split("?")[0] ===
        "/api/auth/change-temporary-password";

    if (
      user.mustChangePassword &&
      !isPasswordChangeRoute
    ) {
      return res.status(403).json({
        message: "Please change your temporary password first.",
        mustChangePassword: true
      });
    }

    // Store authenticated user
    req.user = user;

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
};

module.exports = authMiddleware;

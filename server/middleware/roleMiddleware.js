const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {

    // Check authentication
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first."
      });
    }

    // Check authorization
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You don't have permission."
      });
    }

    next();
  };
};

module.exports = authorizeRoles;

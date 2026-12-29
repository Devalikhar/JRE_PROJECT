const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {

    // Check authentication
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first."
      });
    }

    // TEMPORARY DEBUGGING
    console.log("Logged-in user role:", req.user.role);
    console.log("Allowed roles:", allowedRoles);
    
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

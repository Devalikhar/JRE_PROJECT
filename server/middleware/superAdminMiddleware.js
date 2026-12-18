const superAdminMiddleware = (req, res, next) => {

  if (req.user && req.user.role === "superadmin") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Access denied. Super Admin only."
  });
};

module.exports = superAdminMiddleware;

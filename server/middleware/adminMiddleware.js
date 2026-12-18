const adminMiddleware = (req, res, next) => {

  if (
    req.user &&
    ["admin", "superadmin"].includes(req.user.role)
  ) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Access denied. Admin privileges required."
  });
};

module.exports = adminMiddleware;

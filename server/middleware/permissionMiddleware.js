const permissions = require("../config/permissions");

const requirePermission = (requiredPermission) => {

  return (req, res, next) => {

    try {
      const role = req.user.role;

      const userPermissions = permissions[role] || [];

      // Super Admin has all permissions
      if (userPermissions.includes("*")) {
        return next();
      }

      // Check required permission
      if (!userPermissions.includes(requiredPermission)) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to perform this action."
        });
      }

      next();

    } catch (error) {
      res.status(500).json({
        message: "Permission checking failed."
      });
    }
  };
};

module.exports = requirePermission;
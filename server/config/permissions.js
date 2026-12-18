const permissions = {
  super_admin: ["*"],

  product_manager: [
    "products.read",
    "products.create",
    "products.update",
    "products.delete",
    "categories.manage"
  ],

  order_manager: [
    "orders.read",
    "orders.update",
    "orders.cancel"
  ],

  support_admin: [
    "customers.read",
    "customers.update",
    "orders.read",
    "reviews.manage"
  ],

  finance_manager: [
    "payments.read",
    "refunds.manage",
    "reports.read"
  ],

  marketing_manager: [
    "products.read",
    "banners.manage",
    "offers.manage",
    "reports.read"
  ]
};

module.exports = permissions;
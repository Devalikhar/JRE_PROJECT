import { useLocation } from "react-router-dom";
import { Search, Plus, Download, Filter } from "lucide-react";

const pageInfo = {
  products: {
    title: "Product Management",
    description: "Manage and organize all your JRE products.",
    button: "Add Product",
  },
  categories: {
    title: "Category Management",
    description: "Manage your store product categories.",
    button: "Add Category",
  },
  orders: {
    title: "Order Management",
    description: "View and manage customer orders.",
    button: "View Orders",
  },
  customers: {
    title: "Customer Management",
    description: "Manage your registered customers.",
    button: "Add Customer",
  },
  inventory: {
    title: "Inventory Management",
    description: "Track stock levels and product availability.",
    button: "Update Stock",
  },
  reviews: {
    title: "Reviews Management",
    description: "Monitor customer feedback and product reviews.",
    button: "View Reviews",
  },
  coupons: {
    title: "Coupon Management",
    description: "Create and manage promotional offers.",
    button: "Create Coupon",
  },
  banners: {
    title: "Banner Management",
    description: "Manage promotional banners on your website.",
    button: "Add Banner",
  },
  analytics: {
    title: "Analytics",
    description: "Review your store performance.",
    button: "Export Report",
  },
  settings: {
    title: "Settings",
    description: "Manage your admin panel preferences.",
    button: "Save Changes",
  },
};

export default function AdminPage() {
  const location = useLocation();
  const pageKey = location.pathname.split("/").filter(Boolean).pop();
  const page = pageInfo[pageKey] || pageInfo.products;

  return (
    <div className="management-page">
      <div className="page-heading">
        <div>
          <h1>{page.title}</h1>
          <p>{page.description}</p>
        </div>

        <button className="primary-btn">
          <Plus size={18} />
          {page.button}
        </button>
      </div>

      <div className="management-toolbar">
        <div className="management-search">
          <Search size={18} />
          <input placeholder={`Search ${pageKey}...`} />
        </div>

        <button className="secondary-btn">
          <Filter size={17} />
          Filter
        </button>

        <button className="secondary-btn">
          <Download size={17} />
          Export
        </button>
      </div>

      <div className="empty-management-card">
        <div className="empty-icon">
          <Search size={28} />
        </div>
        <h2>{page.title}</h2>
        <p>
          Your {pageKey} data and management tools will appear here.
        </p>
      </div>
    </div>
  );
}
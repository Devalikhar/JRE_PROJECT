import { useEffect, useState } from "react";
import { Search, Pencil, Trash2, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { TableSkeleton } from "../components/skeletons/Skeletons";
import "./ManageProduct.css";
import {
  
  Package,
  PackageCheck,
  AlertTriangle,
  PackageX
} from "lucide-react";

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 5;


  
  // 1. Fetch products from MongoDB through backend API
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await fetch("https://jre-project.onrender.com/api/products");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch products");
      }

      setProducts(data.products || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };


  const fetchMyOrders = async () => {
  try {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const response = await fetch(
      "https://jre-project.onrender.com/api/orders/my-orders",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    console.log("Orders API:", data);

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch orders");
    }

    // Handle both array and object response formats
    const ordersData = Array.isArray(data)
      ? data
      : Array.isArray(data.orders)
      ? data.orders
      : [];

    setOrders(ordersData);

  } catch (error) {
    console.error("Fetch Orders Error:", error);
    setOrders([]);
    setError(error.message);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchProducts();
  }, []);

  // 2. Search products
  // const filtered = products.filter((product) =>
  //   product.name.toLowerCase().includes(search.toLowerCase())
  // );
  const filtered = products.filter((product) =>
  product.name.toLowerCase().includes(search.toLowerCase())
);

// Pagination calculations
const totalPages = Math.ceil(filtered.length / productsPerPage);

const startIndex = (currentPage - 1) * productsPerPage;

const currentProducts = filtered.slice(
  startIndex,
  startIndex + productsPerPage
);


  const totalProducts = products.length;

const inStockProducts = products.filter(
  (product) => Number(product.stock) > 10
).length;

const lowStockProducts = products.filter(
  (product) =>
    Number(product.stock) > 0 &&
    Number(product.stock) <= 10
).length;

const outOfStockProducts = products.filter(
  (product) => Number(product.stock) <= 0
).length;

  // 3. Delete product from MongoDB
  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `https://jre-project.onrender.com/api/products/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete product");
      }

      setProducts((prevProducts) =>
        prevProducts.filter((product) => product._id !== id)
      );

      setMessage("Product deleted successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="manage-products-page">
      <div className="page-heading">
        <div>
          <h1>Manage Products</h1>
          <p>View and manage your store products.</p>
        </div>

        <Link to="/admin/add-product" className="save-btn">
          <Plus size={18} /> Add Product
        </Link>
      </div>


      <div className="product-stats-grid">

  <div className="product-stat-card">
    <div>
      <p>Total Products</p>
      <h2>{totalProducts}</h2>
      <span>All listed products</span>
    </div>
    <div className="product-stat-icon blue">
      <Package size={21} />
    </div>
  </div>

  <div className="product-stat-card">
    
    <div>
      <p>In Stock</p>
      <h2>{inStockProducts}</h2>
      <span>Available products</span>
    </div>
    <div className="product-stat-icon green">
      <PackageCheck size={21} />
    </div>
  </div>

  <div className="product-stat-card">
   
    <div>
      <p>Low Stock</p>
      <h2>{lowStockProducts}</h2>
      <span>Need restocking</span>
    </div>
     <div className="product-stat-icon orange">
      <AlertTriangle size={21} />
    </div>
  </div>

  <div className="product-stat-card">

    <div>
      <p>Out of Stock</p>
      <h2>{outOfStockProducts}</h2>
      <span>Currently unavailable</span>
    </div>
        <div className="product-stat-icon red">
      <PackageX size={21} />
    </div>
  </div>

</div>

      <section className="admin-panel">
        <div className="product-toolbar">
          <h2>All Products ({filtered.length})</h2>

          <div className="navbar-search">
            <Search size={18} />
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}

            />
          </div>
        </div>

        {message && <p>{message}</p>}

        <div className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
          
                 <th>Product</th>
                 <th>Product ID</th>
                 <th>Category</th>
                 <th>Price</th>
                 <th>Stock Status</th>
                 <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
  <tr>
    <td colSpan="6" className="skeleton-table-cell">
      <TableSkeleton rows={6} columns={6} />
    </td>
  </tr>
) : filtered.length > 0 ? (

  currentProducts.map((product) => (
  <tr key={product._id}>
    <td>
      <div className="product-info-cell">
        <img
          src={product.image?.[0] || "/placeholder.png"}
          alt={product.name}
          className="product-thumbnail"
        />
        <span>{product.name}</span>
      </div>
    </td>

    <td>#{product._id.slice(-6)}</td>

    <td>{product.category}</td>

    <td className="product-price">
      ₹{Number(product.price).toLocaleString("en-IN")}
    </td>

    <td>
      <span
        className={`stock-status ${
          product.stock <= 0
            ? "out-of-stock"
            : product.stock <= 10
            ? "low-stock"
            : "in-stock"
        }`}
      >
        {product.stock <= 0
          ? "Out of Stock"
          : product.stock <= 10
          ? "Low Stock"
          : "In Stock"}
      </span>
    </td>

    <td>
      <div className="action-buttons">
        <Link
          to={`/admin/edit-product/${product._id}`}
          className="edit-action"
          title="Edit Product"
        >
          <Pencil size={17} />
        </Link>

        <button
          className="delete-action"
          title="Delete Product"
          onClick={() => deleteProduct(product._id)}
        >
          <Trash2 size={17} />
        </button>
      </div>
    </td>
  </tr>
))
) : (
  <tr>
    <td colSpan="6">No products found.</td>
  </tr>
)}
            </tbody>
          </table>
        </div>



{!loading && filtered.length > 0 && (
 
  
<div className="pagination-container">
  <p className="pagination-info">
    Showing {startIndex + 1}–
    {Math.min(startIndex + productsPerPage, filtered.length)}
    {" "}of {filtered.length} products
  </p>

  <div className="pagination-buttons">
    <button
      disabled={currentPage === 1}
      onClick={() => setCurrentPage((prev) => prev - 1)}
    >
      &lt;
    </button>

    {Array.from(
  { length: Math.min(3, totalPages) },
  (_, index) => {
    const pageNumber = currentPage <= 2
      ? index + 1
      : currentPage >= totalPages - 1
      ? totalPages - 2 + index
      : currentPage - 1 + index;

    return (
      <button
        key={pageNumber}
        className={currentPage === pageNumber ? "active" : ""}
        onClick={() => setCurrentPage(pageNumber)}
      >
        {pageNumber}
      </button>
    );
  }
)}

    <button
      disabled={currentPage === totalPages}
      onClick={() => setCurrentPage((prev) => prev + 1)}
    >
      &gt;
    </button>
  </div>
</div>

)}

      </section>
    </div>
  );
}

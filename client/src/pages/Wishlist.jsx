import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useNavigate} from "react-router-dom";

import {
  Heart,
  ShoppingCart,
  Trash2,
  Truck,
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  Package,
  ChevronRight
} from "lucide-react";

import { getItems, removeItem, addItem } from "../utils/store";
import "./Wishlist.css";

export default function Wishlist() {
  const [products, setProducts] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
    const navigate = useNavigate();

  const getProductId = (product) => product._id || product.id;

  const updateWishlist = () => {
    setProducts(getItems("wishlist"));
  };

  useEffect(() => {
    updateWishlist();

    window.addEventListener("jre-store-update", updateWishlist);

    return () => {
      window.removeEventListener("jre-store-update", updateWishlist);
    };
  }, []);

  const handleRemove = (id) => {
    removeItem("wishlist", id);
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleAddToCart = (product) => {
    addItem("cart", product);
    alert("Product added to cart!");
  };

  const handleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === products.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(products.map(getProductId));
    }
  };

  const handleRemoveSelected = () => {
    selectedIds.forEach((id) => {
      removeItem("wishlist", id);
    });

    setSelectedIds([]);
    updateWishlist();
  };

  const handleMoveAllToCart = () => {
    products.forEach((product) => {
      addItem("cart", product);
      removeItem("wishlist", getProductId(product));
    });

    setSelectedIds([]);
    updateWishlist();
  };

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  const allSelected =
    products.length > 0 && selectedIds.length === products.length;

  return (
    <div className="wishlist-page">
      <div>
                <span onClick={() => navigate("/")}>Home</span>
      
                <ChevronRight size={15} />
                <span>My Wishlist</span>
              </div>
      
      {/* Wishlist Header */}
      <div className="wishlist-heading">
        <div className="wishlist-title">
          <div className="wishlist-icon-box">
            <Heart size={35} />
          </div>

          <div>
            <h1>My Wishlist</h1>
            <p>Your favourite products, saved for later.</p>
          </div>
        </div>

        <div className="wishlist-count">
          <Heart size={19} />
          <span>{products.length} Items</span>
        </div>
      </div>

      {products.length === 0 ? (

        /* Empty Wishlist */
        <div className="wishlist-empty">
          <div className="empty-heart">
            <Heart size={65} />
          </div>

          <h2>Your wishlist is empty!</h2>

          <p>
            You haven't saved any favourite products yet.
            Explore our collection and save products you love.
          </p>

          <Link to="/products" className="wishlist-explore-btn">
            <ArrowLeft size={17} />
            Explore Products
          </Link>
        </div>

      ) : (

        <>

          {/* Selection Toolbar */}
          <div className="wishlist-toolbar">

            <label className="wishlist-select-all">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={handleSelectAll}
              />
              <span>Select All</span>
            </label>

            <div className="wishlist-toolbar-actions">

              <span className="selected-count">
                {selectedIds.length} selected
              </span>

              <button
                className="remove-selected-btn"
                onClick={handleRemoveSelected}
                disabled={selectedIds.length === 0}
              >
                <Trash2 size={16} />
                Remove Selected
              </button>

              <button
                className="move-all-btn"
                onClick={handleMoveAllToCart}
              >
                <ShoppingCart size={17} />
                Move All to Cart
              </button>

            </div>
          </div>

          {/* Vertical Wishlist Products */}
          <div className="wishlist-products">

            {products.map((product) => {
              const id = getProductId(product);

              return (
                <div className="wishlist-product-card" key={id}>

                  {/* Checkbox */}
                  <div className="wishlist-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(id)}
                      onChange={() => handleSelect(id)}
                      aria-label={`Select ${product.name || product.title}`}
                    />
                  </div>

                  {/* Product Image */}
                  <div className="wishlist-product-image">
                    <img
                      src={product.imageUrl || product.image}
                      alt={product.name || product.title}
                    />
                  </div>

                  {/* Product Information */}
                  <div className="wishlist-product-details">

                    <h3>{product.name || product.title}</h3>

                    {product.brand && (
                      <p className="wishlist-brand">
                        Brand: {product.brand}
                      </p>
                    )}

                    <div className="wishlist-product-price">
                      ₹{formatPrice(product.price)}
                    </div>

                    <div className="wishlist-stock">
                      {product.stock > 0 ? (
                        <>
                          <CheckCircle2 size={16} />
                          In Stock
                        </>
                      ) : product.stock === 0 ? (
                        <>
                          <Package size={16} />
                          Out of Stock
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={16} />
                          Availability to be confirmed
                        </>
                      )}
                    </div>

                    <div className="wishlist-benefits">

                      {product.deliveryInfo && (
                        <span>
                          <Truck size={17} />
                          {product.deliveryInfo}
                        </span>
                      )}

                      {product.warranty && (
                        <span>
                          <ShieldCheck size={17} />
                          {product.warranty}
                        </span>
                      )}

                    </div>

                  </div>

                  {/* Product Actions */}
                  <div className="wishlist-product-actions">

                    <button
                      className="wishlist-add-btn"
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stock === 0}
                    >
                      <ShoppingCart size={17} />
                      Add to Cart
                    </button>

                    <button
                      className="wishlist-remove-btn"
                      onClick={() => handleRemove(id)}
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>

                  </div>

                </div>
              );
            })}

          </div>

          {/* Promotional Banner */}
          <div className="wishlist-offer-banner">

            <div className="offer-icon">
              <Package size={25} />
            </div>

            <div className="offer-content">
              <h3>Looking for a better deal?</h3>
              <p>
                Explore our latest products and special offers.
              </p>
            </div>

            <Link to="/products" className="offer-explore-btn">
              Explore Products
            </Link>

          </div>

        </>
      )}

    </div>
  );
}

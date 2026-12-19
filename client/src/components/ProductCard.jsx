import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Link,useNavigate } from "react-router-dom";
import { ArrowUpRight, Heart, ShoppingCart, Star } from "lucide-react";
import { addItem, getItems, removeItem } from "../utils/store";
import "./ProductCard.css";
import notify from "../utils/notify";

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  const isLoggedIn = !!localStorage.getItem("token");
  const productId = product._id || product.id;

  const [isLiked, setIsLiked] = useState(() =>
    getItems("wishlist").some(
      (item) => (item._id || item.id) === productId
    )
  );

  useEffect(() => {
    const update = () => {
      setIsLiked(
        getItems("wishlist").some(
          (item) => (item._id || item.id) === productId
        )
      );
    };

    window.addEventListener("jre-store-update", update);

    return () =>
      window.removeEventListener("jre-store-update", update);
  }, [productId]);

  const handleLike = () => {
  if (!isLoggedIn) {
    setShowLoginPopup(true);
    return;
  }

  if (isLiked) {
    removeItem("wishlist", productId);

    notify.info(
      "Removed from Wishlist",
      `${product.name} has been removed from your wishlist.`
    );
  } else {
    addItem("wishlist", product);

    notify.success(
      "Added to Wishlist!",
      `${product.name} has been added to your wishlist.`
    );
  }

  window.dispatchEvent(new Event("jre-store-update"));
};

const handleAddToCart = () => {
  if (!isLoggedIn) {
    setShowLoginPopup(true);
    return;
  }

  addItem("cart", product);

  notify.success(
    "Added to Cart!",
    `${product.name} has been added to your cart.`
  );
};


const rating = Number(product.rating || 0);

const productImage = Array.isArray(product.image)
  ? product.image.find(
      (url) => typeof url === "string" && url.trim()
    )
  : product.image || product.imageUrl || "";

  return (
    <>
    <div className="product-card">

      {/* PRODUCT IMAGE */}
      <Link
        to={`/products/${productId}`}
        className="product-image"
      >
        <div className="product-image-container">
{productImage ? (
  <img
    src={productImage}
    alt={product.name}
    onError={(e) => {
      console.log("Image failed:", e.currentTarget.src);
    }}
  />
) : (
  <div className="no-product-image">
    Image Not Available
  </div>
)}
         
          <button
            type="button"
            className={`wishlist-icon ${isLiked ? "liked" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleLike();
            }}
          >
            <Heart 
            size={21} 
            fill={isLiked ? "red" : "none"} 
            color={isLiked ? "red" : "#333"}
            />
          </button>
        </div>

        <span>
          View details <ArrowUpRight size={15} />
        </span>
      </Link>

      {/* PRODUCT INFORMATION */}
      <div className="product-info">

        {/* <small className="product-category">
          {product.category}
        </small> */}

          <h3 className="product-card-title">
          {product.name}
        </h3>
          <div className="btn-icon">
        <div className="product-bottom">
          <strong>
            ₹{Number(product.price).toLocaleString("en-IN")}
          </strong>

          <Link
            to={`/products/${productId}`}
            className="enquire-btn"
          >
            Enquire now
          </Link>
        </div>
        <div>
               <button
                  className="mobile-cart-icon"
                  onClick={(e) => {
                  e.stopPropagation();
                  handleAddToCart(product);
                  }}
                  aria-label="Add to cart"
                  title="Add to cart"
                >
                <ShoppingCart size={19} />
                </button>
              </div>
                  </div>

        {/* PRODUCT RATING */}
        <div className="product-card-rating">
          {rating > 0 ? (
            <>
              <span className="rating-number">
                {rating.toFixed(1)}
              </span>

              <div className="rating-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={17}
                    fill={star <= Math.round(rating) ? "#ff9f1c" : "none"}
                    color="#ff9f1c"
                  />
                ))}
              </div>

              <span className="rating-count">
                ({product.totalRatings || 0})
              </span>
            </>
          ) : (
            <span className="rating-placeholder"></span>
          )}
        </div>


     {/* Desktop Add to Cart Button */}
  <button
  className="add-cart-btn desktop-cart-btn"
  onClick={(e) => {
    e.stopPropagation();
    handleAddToCart(product);
  }}
>
  Add to Cart
</button>


  </div>
</div>

  


{showLoginPopup &&
  createPortal(
    <div
      className="login-popup-overlay"
      onClick={() => setShowLoginPopup(false)}
    >
      <div
        className="login-popup"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="login-popup-close"
          onClick={() => setShowLoginPopup(false)}
        >
          ×
        </button>

        <h2>Login Required</h2>

        <p>
          Please login to your account to add products
          to your cart or wishlist.
        </p>

        <div className="login-popup-buttons">
          <button
            className="login-cancel-btn"
            onClick={() => setShowLoginPopup(false)}
          >
            Cancel
          </button>

          <button
            className="login-confirm-btn"
            onClick={() => navigate("/login")}
          >
            Login
          </button>
        </div>
      </div>
    </div>,
    document.body
  )}
  </>
   
  );
}

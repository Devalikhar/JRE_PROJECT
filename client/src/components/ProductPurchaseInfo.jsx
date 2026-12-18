import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Star,
  Truck,
  ShieldCheck,
  RotateCcw,
  MapPin,
  ShoppingCart,
  Zap,
  Heart,
  Plus,
  Minus,
  CheckCircle,
  X,
} from "lucide-react";

import "./ProductPurchaseInfo.css";
import notify from "../utils/notify";

export default function ProductPurchaseInfo({ product }) {
  const navigate = useNavigate();

  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState("");
  const [deliveryMessage, setDeliveryMessage] = useState("");

  if (!product) return null;


const info = product.purchaseInfo || {};


const stock = Number(info.stock ?? 12);

const price = Number(product.price) || 0;



const originalPrice = Number(info.originalPrice ?? product.price);
const averageRating = Number(info.rating ?? product.rating ?? 0);
const totalRatings = Number(info.totalRatings ?? product.totalRatings ?? 0);

const savings = Math.max(0, originalPrice - price);

const productImage =
  product.image ||
  product.imageUrl ||
  product.images?.[0] ||
  "";

const addToStorage = (storageKey) => {
  const items = JSON.parse(localStorage.getItem(storageKey) || "[]");
  const productId = product._id || product.id;

  if (storageKey === "cart") {
    const existingItem = items.find(
      (item) => (item._id || item.id) === productId
    );

    if (existingItem) {
      existingItem.quantity =
        Number(existingItem.quantity || 1) + Number(quantity);
    } else {
      items.push({ ...product, quantity: Number(quantity) });
    }
  } else {
    const alreadyExists = items.some(
      (item) => (item._id || item.id) === productId
    );

    if (!alreadyExists) {
      items.push({ ...product });
    }
  }

  localStorage.setItem(storageKey, JSON.stringify(items));
  window.dispatchEvent(new Event("jre-store-update"));
};


const handleAddToCart = () => {
  if (stock <= 0 || quantity > stock) {
    notify.error(
      "Out of Stock!",
      "This product is currently unavailable."
    );
    return;
  }

  addToStorage("cart");

  notify.success(
    "Added to Cart!",
    `${product.name} has been added to your cart.`
  );
};

const handleWishlist = () => {
  const existingItems = JSON.parse(
    localStorage.getItem("wishlist") || "[]"
  );

  const alreadyExists = existingItems.some(
    (item) =>
      String(item._id || item.id) ===
      String(product._id || product.id)
  );

  if (alreadyExists) {
    notify.info(
      "Already in Wishlist!",
      `${product.name} is already in your wishlist.`
    );
    return;
  }

  addToStorage("wishlist");

  notify.success(
    "Added to Wishlist!",
    `${product.name} has been added to your wishlist.`
  );
};
 

const handleBuyNow = () => {
  if (stock <= 0 || quantity > stock) {
    notify.error(
      "Unavailable Quantity",
      "Please select an available quantity."
    );
    return;
  }

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const userId = user?._id || user?.id;

  const checkoutKey = userId
    ? `checkoutItems_${userId}`
    : "checkoutItems_guest";

  const checkoutProduct = {
    ...product,
    quantity: Number(quantity),
  };

  localStorage.setItem(
    checkoutKey,
    JSON.stringify([checkoutProduct])
  );

  navigate("/checkout");
};


  const checkDelivery = () => {
    if (!/^\d{6}$/.test(pincode)) {
      setDeliveryMessage("Please enter a valid 6-digit pincode.");
      return;
    }

    setDeliveryMessage(
      `Delivery availability for ${pincode} will need confirmation.`
    );
  };

  const changeQuantity = (value) => {
    setQuantity((current) =>
      Math.min(stock, Math.max(1, current + value))
    );
  };

  return (
    <section className="purchase-info">

      {/* PRODUCT NAME */}
      <h1 className="purchase-product-name">
        {product.name}
      </h1>

      {/* QUALITY BADGE */}
      <div className="quality-certified">
        <ShieldCheck size={17} />
        <span>Quality Certified</span>
      </div>

      <p className="quality-description">
        Product packaging and quality check information will be
        shared with you after dispatch.
      </p>

      {/* RATINGS */}
      {totalRatings > 0 && (
        <div className="purchase-rating">
          <span className="rating-number">
            {averageRating.toFixed(1)}
            <Star size={15} fill="currentColor" />
          </span>

          <span>{totalRatings} ratings</span>
        </div>
      )}

      {/* PRICE */}
      <div className="purchase-price-section">
        <div className="purchase-price">
          <strong>₹{price.toLocaleString("en-IN")}</strong>

          {originalPrice > price && (
            <del>
              ₹{originalPrice.toLocaleString("en-IN")}
            </del>
          )}
        </div>

        <span className="inclusive-tax">
          Inclusive of all taxes
        </span>

        {savings > 0 && (
          <p className="purchase-savings">
            You save ₹{savings.toLocaleString("en-IN")} on this order
          </p>
        )}
      </div>

      {/* OFFERS */}
      <div className="available-offers">
        <h3>Available offers</h3>

        <div className="offer-item">
          <Truck size={19} />
          <span>Free delivery on this item</span>
        </div>

        <div className="offer-item">
          <ShieldCheck size={19} />
          <span>Secure online payment</span>
        </div>

        <div className="offer-item">
          <RotateCcw size={19} />
          <span>24-hour defect returns for manufacturing issues</span>
        </div>
      </div>

      {/* SIZE / VARIANT */}
      {(product.size || product.variant || product.power) && (
        <div className="purchase-variant">
          <h3>Size / Variant</h3>

          <button type="button" className="variant-option">
            {product.size || product.variant || product.power}
          </button>
        </div>
      )}

      {/* QUANTITY AND STOCK */}
      <div className="purchase-quantity-section">
        <div>
          <h3>Quantity</h3>

          <div className="quantity-control">
            <button
              type="button"
              onClick={() => changeQuantity(-1)}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
            >
              <Minus size={15} />
            </button>

            <span>{quantity}</span>

            <button
              type="button"
              onClick={() => changeQuantity(1)}
              disabled={quantity >= stock}
              aria-label="Increase quantity"
            >
              <Plus size={15} />
            </button>
          </div>
        </div>

        <span className="stock-text">
          {stock > 0 ? `${stock} available` : "Out of stock"}
        </span>
      </div>

      {/* DELIVERY PINCODE */}
      <div className="purchase-delivery">
        <h3>
          <MapPin size={18} />
          Deliver to
        </h3>

        <div className="pincode-control">
          <input
            type="text"
            value={pincode}
            onChange={(e) => {
              setPincode(e.target.value.replace(/\D/g, "").slice(0, 6));
              setDeliveryMessage("");
            }}
            placeholder="Enter pincode"
            maxLength={6}
          />

          <button type="button" onClick={checkDelivery}>
            Check
          </button>
        </div>

        {deliveryMessage && (
          <p className="delivery-message">
            {deliveryMessage}
          </p>
        )}

        <div className="purchase-assurance">
          <span>Prepaid only</span>
          <span>24-hour defect returns</span>
          <span>Secure packaging</span>
        </div>
      </div>

      {/*ACTION BUTTONS*/}
      <div className="purchase-actions">
        <button
          type="button"
          className="purchase-cart-btn"
          onClick={handleAddToCart}
          disabled={stock <= 0}
        >
          <ShoppingCart size={19} />
          Add to Cart
        </button>

        <button
          type="button"
          className="purchase-buy-btn"
          onClick={handleBuyNow}
          disabled={stock <= 0}
        >
          <Zap size={18} />
          Buy Now
        </button>

        <button
          type="button"
          className="purchase-wishlist-btn"
          onClick={handleWishlist}
          aria-label="Add to wishlist"
        >
          <Heart size={21} />
        </button>
      </div>

      {/* SELLER INFORMATION */}
      <div className="purchase-seller-info">
        <p>
          Sold by <strong>{product.seller || "Jaanta Raja Enterprises"}</strong>
        </p>

        <span>Ships from India</span>
        <span>Return policy applicable</span>
      </div>

      {/* SUCCESS POPUP */}
 

    </section>
  );
}

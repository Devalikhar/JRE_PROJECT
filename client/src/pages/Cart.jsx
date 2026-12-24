import { useState, useEffect } from "react";
import { getItems, removeItem, setItems } from "../utils/store";
import ProductCard from "../components/ProductCard";
import { ShoppingBag, Trash2, Plus, Minus } from "lucide-react";
import "./Cart.css";
import { useNavigate } from "react-router-dom";
import{ChevronRight} from "lucide-react";
export default function AddToCart() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);

  const updateCart = () => {
    setProducts(getItems("cart"));
  };

  useEffect(() => {
    updateCart();

    window.addEventListener("jre-store-update", updateCart);

    return () => {
      window.removeEventListener("jre-store-update", updateCart);
    };
  }, []);

  const subtotal = products.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );


  const changeQuantity = (id, amount) => {
  const updated = products.map((item) =>
    String(item._id || item.id) === String(id)
      ? {
          ...item,
          quantity: Math.max(
            1,
            Number(item.quantity || 1) + amount
          ),
        }
      : item
  );

  setItems("cart", updated);
  setProducts(updated);
};

  const handleRemove = (id) => {
    removeItem("cart", id);
    updateCart();
  };


  const handleCheckout = () => {
  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  if (!user) {
    alert("Please login before checkout.");
    navigate("/login");
    return;
  }

  const userId = user._id || user.id;
  const checkoutKey = userId
    ? `checkoutItems_${userId}`
    : "checkoutItems_guest";

  localStorage.setItem(
    checkoutKey,
    JSON.stringify(products)
  );

  navigate("/Checkout");
};
  return (
    <div className="cart-page">

      <div>
          <span onClick={() => navigate("/")}>Home</span>
            
            <ChevronRight size={15} />
            <span>My Cart</span>
        </div>
            
      <div className="cart-header">
        <div>
          <h1>Shopping Cart</h1>
          <p>Review your selected products before checkout.</p>
        </div>

        <div className="cart-count">
          <ShoppingBag size={20} />
          {products.length} Items
        </div>
      </div>

      {products.length === 0 ? (
        <div className="empty-cart">
          <ShoppingBag size={65} />
          <h2>Your cart is empty!</h2>
          <p>Looks like you haven't added anything to your cart yet.</p>
          <a href="/products" className="continue-btn">
            Continue Shopping
          </a>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-products">
            {products.map((product) => (
              <div className="cart-product" key={product._id || product.id}>
                <div className="cart-image">
                  <img
                    src={product.imageUrl || product.image}
                    alt={product.name}
                  />
                </div>

                <div className="cart-product-info">
                  <h3>{product.name || product.title}</h3>

                  <p className="cart-price">
                    ₹{Number(product.price || 0).toLocaleString("en-IN")}
                  </p>

                  <div className="cart-actions">
                    <div className="quantity-control">
                      <button
                        onClick={() =>
                          changeQuantity(product._id || product.id, -1)
                        }
                      >
                        <Minus size={15} />
                      </button>

                      <span>{product.quantity || 1}</span>

                      <button
                        onClick={() =>
                          changeQuantity(product._id || product.id, 1)
                        }
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <button
                      className="remove-cart"
                      onClick={() =>
                        handleRemove(product._id || product.id)
                      }
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
                  </div>
                </div>

                <div className="cart-item-total">
                  ₹
                  {(
                    Number(product.price || 0) *
                    Number(product.quantity || 1)
                  ).toLocaleString("en-IN")}
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>

            <div className="summary-row">
              <span>Delivery</span>
              <span className="free-delivery">FREE</span>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-total">
              <span>Total Amount</span>
              <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
            </div>

            {/* <button className="checkout-btn">
              Proceed to Checkout
            </button> */}

            {/* <button
            className="checkout-btn"
            onClick={() => navigate("/Checkout")}
            >
            Proceed to Checkout
            </button> */}

              <button
              className="checkout-btn"
              onClick={handleCheckout}
              >
              Proceed to Checkout
              </button>
            <a href="/products" className="continue-shopping">
              Continue Shopping
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

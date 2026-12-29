import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Checkout.css";
import { getItems, setItems } from "../utils/store";
import Products from "./Products";

export default function Checkout() {
  const navigate = useNavigate();


  const user = JSON.parse(
  localStorage.getItem("user") || "null"
);

const userId = user?._id || user?.id;

const checkoutKey = userId
  ? `checkoutItems_${userId}`
  : "checkoutItems_guest";

const products = JSON.parse(
  localStorage.getItem(checkoutKey) || "[]"
);

  // Customer information state
  const [customer, setCustomer] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [errors, setErrors] = useState({});
  // Handle customer input changes
  const handleCustomerChange = (e) => {
    const { name, value } = e.target;

    setCustomer((prev) => ({
      ...prev,
      [name]: value,
    }));


     setErrors((prev) => ({
    ...prev,
    [name]: "",
  }));
  };

  // Get only one image URL
  const getProductImage = (item) => {
    const image = item.imageUrl || item.image;

    if (Array.isArray(image)) {
      return image[0] || "/placeholder.png";
    }

    return image || "/placeholder.png";
  };

  const total = products.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) *
      Number(item.quantity || 1),
    0
  );

//   const handlePlaceOrder = async (e) => {
//     e.preventDefault();

//     if (!user) {
//       alert("Please login before placing an order.");
//       navigate("/login");
//       return;
//     }

//     if (!customer.name.trim() ||
//         !customer.email.trim() ||
//         !customer.phone.trim()) {
//       alert("Please fill all customer information.");
//       return;
//     }

//     if (!address.trim()) {
//       alert("Please enter your delivery address.");
//       return;
//     }

//     if (products.length === 0) {
//       alert("No products selected for checkout.");
//       navigate("/cart");
//       return;
//     }

//     try {
//       setLoading(true);

//        const token = localStorage.getItem("token");

//     if (!token) {
//     alert("Your session has expired. Please login again.");
//     navigate("/login");
//     return;
//     }

//       const orderData = {
//         customer: {
//           name: customer.name,
//           email: customer.email,
//           phone: customer.phone,
//           address,
//         },

//         items: products.map((item) => ({
//           productId: item._id || item.id,
//           name: item.name || item.title,
//           price: Number(item.price || 0),
//           quantity: Number(item.quantity || 1),
//           image: getProductImage(item),
//         })),

//         totalAmount: total,
//       };

//       // const token = localStorage.getItem("token");
// console.log("CHECKOUT ITEMS:", Products);
// console.log("ORDER DATA:", orderData);
// const response = await fetch(
//   `${import.meta.env.VITE_API_URL}/api/orders`,
//   {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//     },
//     body: JSON.stringify(orderData),
//   }
// );

// console.log("Products value:", products);
// console.log("Is products an array:", Array.isArray(products));
// console.log("Order items:", orderData.items);
// console.log("First order item:", orderData.items[0]);

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(
//           data.message || "Failed to place order"
//         );
//       }

//       const cart = getItems("cart");

// const purchasedIds = products.map((item) =>
//   String(item._id || item.id)
// );

// const updatedCart = cart.filter(
//   (item) =>
//     !purchasedIds.includes(
//       String(item._id || item.id)
//     )
// );

// setItems("cart", updatedCart);

//       localStorage.removeItem(checkoutKey);
      
//       alert("Order placed successfully!");

//       navigate("/");
//     } 
// catch (error) {
//       alert(error.message);
//     } finally {
//       setLoading(false);
//     }
//   };
const validateForm = () => {
  const newErrors = {};

  // Name validation
  if (!customer.name.trim()) {
    newErrors.name = "Full name is required";
  } else if (!/^[a-zA-Z\s]{3,50}$/.test(customer.name.trim())) {
    newErrors.name = "Enter a valid name (3-50 characters)";
  }

  // Email validation
  if (!customer.email.trim()) {
    newErrors.email = "Email is required";
  } else if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())
  ) {
    newErrors.email = "Enter a valid email address";
  }

  // Phone validation
  if (!customer.phone.trim()) {
    newErrors.phone = "Phone number is required";
  } else if (!/^[6-9]\d{9}$/.test(customer.phone.trim())) {
    newErrors.phone = "Enter a valid 10-digit mobile number";
  }

  // Address validation
  if (!address.trim()) {
    newErrors.address = "Delivery address is required";
  } else if (address.trim().length < 10) {
    newErrors.address = "Address must contain at least 10 characters";
  }

  setErrors(newErrors);

  return Object.keys(newErrors).length === 0;
};




const handlePlaceOrder = async (e) => {
  e.preventDefault();

  if (!user) {
    alert("Please login before placing an order.");
    navigate("/login");
    return;
  }

  if (
    !customer.name.trim() ||
    !customer.email.trim() ||
    !customer.phone.trim()
  ) {
    alert("Please fill all customer information.");
    return;
  }

  if (!address.trim()) {
    alert("Please enter your delivery address.");
    return;
  }

  if (products.length === 0) {
    alert("No products selected for checkout.");
    navigate("/cart");
    return;
  }

  const token = localStorage.getItem("token");

  if (!token) {
    alert("Your session has expired. Please login again.");
    navigate("/login");
    return;
  }

  try {
    setLoading(true);

    const orderData = {
      customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address,
      },

      items: products.map((item) => ({
        productId: item._id || item.id,
        name: item.name || item.title,
        price: Number(item.price || 0),
        quantity: Number(item.quantity || 1),
        image: getProductImage(item),
      })),

      totalAmount: total,
    };



    console.log("CHECKOUT PRODUCTS:", products);

console.log("ORDER ITEMS:", orderData.items);

orderData.items.forEach((item) => {
  console.log("Product ID:", item.productId);
  console.log("Product ID type:", typeof item.productId);
  console.log("Quantity:", item.quantity);
  console.log("Quantity type:", typeof item.quantity);
});

    // Select API according to payment method
    const endpoint =
      paymentMethod === "STRIPE"
        ? "/api/payments/create-checkout-session"
        : "/api/orders";

    const response = await fetch(
      `${import.meta.env.VITE_API_URL}${endpoint}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderData),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to process order.");
    }

    // Stripe payment: redirect customer to Stripe Checkout
    if (paymentMethod === "STRIPE") {
      if (!data.checkoutUrl) {
        throw new Error("Stripe checkout URL was not received.");
      }

      window.location.assign(data.checkoutUrl);
      return;
    }

    // COD: preserve existing order flow
    const cart = getItems("cart");

    const purchasedIds = products.map((item) =>
      String(item._id || item.id)
    );

    const updatedCart = cart.filter(
      (item) =>
        !purchasedIds.includes(
          String(item._id || item.id)
        )
    );

    setItems("cart", updatedCart);
    localStorage.removeItem(checkoutKey);

    alert("Order placed successfully!");
    navigate("/");

  } catch (error) {
    alert(error.message);
  } finally {
    setLoading(false);
  }
};


  if (products.length === 0) {
    return (
      <div className="page container">
        <h2>No products selected</h2>
        <button onClick={() => navigate("/products")}>
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="checkout-page">

      <div className="checkout-heading">
        <div>
          <h1>Checkout</h1>
          <p>
            Enter your delivery details to complete your order.
          </p>
        </div>
      </div>

      <form
        className="checkout-form"
        onSubmit={handlePlaceOrder}
      >

        <div className="checkout-section-title">
          <h3>Customer Information</h3>
        </div>

        <div className="checkout-grid">

          <div className="checkout-field">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={customer.name}
              onChange={handleCustomerChange}
              required
            />
          </div>

          <div className="checkout-field">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={customer.email}
              onChange={handleCustomerChange}
              required
            />
          </div>

          <div className="checkout-field">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={customer.phone}
              onChange={handleCustomerChange}
              required
            />
          </div>

          <div className="checkout-field full-width">
            <label>
              Delivery Address <span>*</span>
            </label>

            <textarea
              placeholder="Enter your complete delivery address..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows="3"
              required
            />
          </div>

        </div>

        <div className="checkout-section-title order-title">
          <h3>Order Summary</h3>
        </div>

        <div className="checkout-products">

          {products.map((item) => (
            <div
              className="checkout-product"
              key={item._id || item.id}
            >
              <div className="checkout-product-image">
                <img
                  src={getProductImage(item)}
                  alt={item.name || item.title}
                />
              </div>

              <div className="checkout-product-info">
                <h4>{item.name || item.title}</h4>
                <p>
                  Quantity: {item.quantity || 1}
                </p>
              </div>

              <strong className="checkout-product-price">
                ₹{(
                  Number(item.price || 0) *
                  Number(item.quantity || 1)
                ).toLocaleString("en-IN")}
              </strong>
            </div>
          ))}

        </div>

        <div className="checkout-total">
          <span>Total Amount</span>
          <strong>
            ₹{total.toLocaleString("en-IN")}
          </strong>
        </div>

        {/* <div className="checkout-payment">
          <div>
            <strong>Payment Method</strong>
            <p>Cash on Delivery</p>
          </div>
          <span className="cod-label">COD</span>
        </div> */}



<div className="checkout-payment">
  <strong>Select Payment Method</strong>

  <label className="payment-option">
    <input
      type="radio"
      name="paymentMethod"
      value="COD"
      checked={paymentMethod === "COD"}
      onChange={(e) => setPaymentMethod(e.target.value)}
    />

    <div>
      <strong>Cash on Delivery</strong>
      <p>Pay when your order is delivered.</p>
    </div>
  </label>

  <label className="payment-option">
    <input
      type="radio"
      name="paymentMethod"
      value="STRIPE"
      checked={paymentMethod === "STRIPE"}
      onChange={(e) => setPaymentMethod(e.target.value)}
    />

    <div>
      <strong>Pay Online with Stripe</strong>
      <p>Secure online payment through Stripe Checkout.</p>
    </div>
  </label>
  </div>


        <div className="checkout-actions">
          {/* <button
            type="submit"
            className="checkout-submit"
            disabled={loading}
          >
            {loading
              ? "Placing Order..."
              : "Place Order"}
          </button> */}
          <button
            type="submit"
            className="checkout-submit"
            disabled={loading}
          >
          {loading
          ? "Please wait..."
          : paymentMethod === "STRIPE"
          ? "Pay Now"
          : "Place Order"}
          </button>
        </div>

      </form>
    </div>
  );
}

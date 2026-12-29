import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./MyOrders.css";
import {
  ChevronRight,
 } from "lucide-react";
 

import OrderSkeleton from "../components/OrderSkeleton"; 

export default function MyOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  useEffect(() => {
  const fetchMyOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/orders/my-orders?page=${currentPage}&limit=5`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch orders");
      }

      setOrders(data.orders || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotalOrders(data.pagination?.totalOrders || 0);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  fetchMyOrders();
}, [currentPage, navigate]);


  if (loading) {
  return (
    <div className="my-orders-page">
      <h1>My Orders</h1>

      {[1, 2, 3, 4, 5].map((item) => (
        <OrderSkeleton key={item} />
      ))}
    </div>
  );
}

  if (error) {
    return (
      <div className="my-orders-page">
        <h2>Unable to load orders</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="my-orders-page empty-orders">
        <h1>My Orders</h1>
        <h2>No orders yet!</h2>
        <p>Your purchased products will appear here.</p>

        <button onClick={() => navigate("/products")}>
          Continue Shopping
        </button>
      </div>
    );
  }



  const getCustomerOrderStatus = (order) => {
  if (
    order.deliveryStatus &&
    order.deliveryStatus !== "Not Assigned"
  ) {
    return order.deliveryStatus;
  }

  return order.status;
};

const formatTrackingDate = (date) => {
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};
//   return (
//     <div className="my-orders-page">

//      <div>
//           <span>Home</span>
//           <ChevronRight size={15} />
//           <span>My Orders</span>
//       </div>
//       <div className="my-orders-heading">
//         <h1>My Orders</h1>
//         <p>Track and manage your purchases.</p>
//       </div>

 
//       <div className="orders-table-container">
//         <table className="my-orders-table">
//           <thead>
//             <tr>
//               <th>Order ID</th>
//               <th>Order Date</th>
//               <th>Products</th>
//               <th>Total Amount</th>
//               <th>Payment</th>
//               <th>Order Status</th>
//               <th>Delivery Address</th>
//             </tr>
//           </thead>

//           <tbody>
//             {Array.isArray(orders) && orders.map((order) => (
//               <tr key={order._id}>
//                 <td className="order-number">
//                   {order.orderNumber}
//                 </td>

//                 <td>
//                   {new Date(order.createdAt).toLocaleDateString("en-IN")}
//                 </td>

//                 <td>
//                   <div className="table-products">
//                     {order.items.map((item, index) => (
//                       <div className="table-product" key={index}>
//                         <img
//                           src={item.image || "/placeholder.png"}
//                           alt={item.name}
//                         />

//                         <div>
//                           <strong>{item.name}</strong>
//                           <p>Qty: {item.quantity}</p>
//                           <p>
//                             ₹{Number(item.price).toLocaleString("en-IN")} each
//                           </p>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </td>

//                 <td className="order-total">
//                   ₹{Number(order.totalAmount).toLocaleString("en-IN")}
//                 </td>

//                 <td>
//                   <div className="payment-info">
//                     <strong>{order.paymentMethod}</strong>
//                     <span>{order.paymentStatus}</span>
//                   </div>
//                 </td>

//                 <td>
//                   <span
//                     className={`order-status ${order.status?.toLowerCase().replace(/\s+/g, "-")}`}
//                   >
//                     {order.status}
//                   </span>
//                 </td>

//                 <td className="delivery-address">
//                   {order.customer?.address || "Address unavailable"}
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>

//              {/* PAGINATION */}
//       <div className="pagination-container">
//         <p>
//           Showing {orders.length} of {totalOrders} orders
//         </p>

//         <div className="pagination-buttons">
//           <button
//             disabled={currentPage === 1}
//             onClick={() => setCurrentPage((prev) => prev - 1)}
//           >
//             Previous
//           </button>

//           <span>
//             Page {currentPage} of {totalPages}
//           </span>

//           <button
//             disabled={currentPage >= totalPages}
//             onClick={() => setCurrentPage((prev) => prev + 1)}
//           >
//             Next
//           </button>
//         </div>
//       </div>


//     </div>
//   );
// }




return (
  <div className="my-orders-page">

    {/* Breadcrumb */}
    <div className="orders-breadcrumb">
      <span onClick={() => navigate("/")}>Home</span>
      <ChevronRight size={15} />
      <span>My Orders</span>
    </div>

    {/* Heading */}
    <div className="my-orders-heading">
      <h1>My Orders</h1>
      <p>Track and manage your purchases.</p>
    </div>

    {/* DESKTOP TABLE */}
    <div className="orders-table-container">
      <table className="my-orders-table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Order Date</th>
            <th>Products</th>
            <th>Total Amount</th>
            <th>Payment</th>
            <th>Order Status</th>
            <th>Delivery Address</th>
          </tr>
        </thead>

        <tbody>
          {orders.map((order) => (
            <tr key={order._id}>
              <td className="order-number">
                {order.orderNumber}
              </td>

              <td>
                {new Date(order.createdAt).toLocaleDateString("en-IN")}
              </td>

              <td>
                <div className="table-products">
                  {order.items.map((item, index) => (
                    <div className="table-product" key={index}>
                      <img
                        src={item.image || "/placeholder.png"}
                        alt={item.name}
                      />
                      <div>
                        <strong>{item.name}</strong>
                        <p>Qty: {item.quantity}</p>
                        <p>
                          ₹{Number(item.price).toLocaleString("en-IN")} each
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </td>

              <td className="order-total">
                ₹{Number(order.totalAmount).toLocaleString("en-IN")}
              </td>

              <td>
                <div className="payment-info">
                  <strong>{order.paymentMethod}</strong>
                  <span>{order.paymentStatus}</span>
                </div>
              </td>

              {/* <td>
                <span className={`order-status ${order.status?.toLowerCase().replace(/\s+/g, "-")}`}>
                  {order.status}
                </span>
              </td> */}



              <td>
  <span
    className={`order-status ${getCustomerOrderStatus(order)?.toLowerCase().replace(/\s+/g, "-")}`}
  >
    {getCustomerOrderStatus(order)}
  </span>

  <details className="order-tracking">
    <summary>Track Order</summary>

    <div className="tracking-timeline">
      {order.trackingHistory?.length > 0 ? (
        order.trackingHistory.map((item, index) => (
          <div className="tracking-item" key={item._id || index}>
            <div className="tracking-dot"></div>

            <div className="tracking-content">
              <strong>{item.status}</strong>

              <p>{item.note}</p>

              <span>
                {formatTrackingDate(item.updatedAt)}
              </span>
            </div>
          </div>
        ))
      ) : (
        <p className="no-tracking">
          Tracking information is not available yet.
        </p>
      )}
    </div>
  </details>
</td>

              <td className="delivery-address">
                {order.customer?.address || "Address unavailable"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    {/* MOBILE ORDER CARDS */}
    <div className="mobile-orders-list">
      {orders.map((order) => (
        <div className="mobile-order-card" key={order._id}>

          {/* Card header */}
          <div className="mobile-order-header">
            <div>
              <span className="mobile-label">ORDER ID</span>
              <strong>{order.orderNumber}</strong>
            </div>

            {/* <span className={`order-status ${order.status?.toLowerCase().replace(/\s+/g, "-")}`}>
              {order.status}
            </span> */}

            <span
  className={`order-status ${getCustomerOrderStatus(order)?.toLowerCase().replace(/\s+/g, "-")}`}
>
  {getCustomerOrderStatus(order)}
</span>
          </div>

          <div className="mobile-order-date">
            Order placed on{" "}
            {new Date(order.createdAt).toLocaleDateString("en-IN")}
          </div>



          {/* Delivery Tracking */}
<details className="order-tracking mobile-tracking">
  <summary>Track Order</summary>

  <div className="tracking-timeline">
    {order.trackingHistory?.length > 0 ? (
      order.trackingHistory.map((item, index) => (
        <div className="tracking-item" key={item._id || index}>
          <div className="tracking-dot"></div>

          <div className="tracking-content">
            <strong>{item.status}</strong>

            <p>{item.note}</p>

            <span>
              {formatTrackingDate(item.updatedAt)}
            </span>
          </div>
        </div>
      ))
    ) : (
      <p className="no-tracking">
        Tracking information is not available yet.
      </p>
    )}
  </div>
</details>

          <div className="mobile-order-products">
            {order.items.map((item, index) => (
              <div className="mobile-order-product" key={index}>
                <img
                  src={item.image || "/placeholder.png"}
                  alt={item.name}
                />

                <div className="mobile-product-info">
                  <strong>{item.name}</strong>
                  <p>Qty: {item.quantity}</p>
                  <p>
                    ₹{Number(item.price).toLocaleString("en-IN")} each
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Payment information */}
          <div className="mobile-order-details">
            {/* <div>
              <span>Payment Method</span>
              <strong>{order.paymentMethod}</strong>
            </div> */}

            {/* <div>
              <span>Payment Status</span>
              <strong>{order.paymentStatus}</strong>
            </div> */}

            <div>
              <span>Delivery Address</span>
              <strong>
                {order.customer?.address || "Address unavailable"}
              </strong>
            </div>
          </div>

          {/* Total */}
          <div className="mobile-order-footer">
            <span>Total Amount</span>
            <strong>
              ₹{Number(order.totalAmount).toLocaleString("en-IN")}
            </strong>
          </div>

        </div>
      ))}
    </div>

    {/* PAGINATION - SHARED */}
    <div className="pagination-container">
      <p>
        Showing {orders.length} of {totalOrders} orders
      </p>

      <div className="pagination-buttons">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((prev) => prev - 1)}
        >
          Previous
        </button>

        <span>
          Page {currentPage} of {totalPages}
        </span>

        <button
          disabled={currentPage >= totalPages}
          onClick={() => setCurrentPage((prev) => prev + 1)}
        >
          Next
        </button>
      </div>
    </div>

  </div>
)
};

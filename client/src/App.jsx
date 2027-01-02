import { Routes, Route } from "react-router-dom";

import WebsiteLayout from "./WebsiteLayout";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Wishlist from "./pages/Wishlist";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Terms from "./pages/Terms";
import ShippingPolicy from "./pages/ShippingPolicy";

import ScrollToTop from "./components/ScrollToTop";
import AdminRoute from "./components/AdminRoute";
import SuperAdminRoute from "./components/SuperAdminRoute";

import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import AdminManagement from "./admin/AdminManagement";

import AddProduct from "./pages/AddProduct";
import ManageProducts from "./pages/ManageProducts";
import Orders from "./pages/Orders";
import Users from "./pages/Users";
import EditProduct from "./pages/EditProduct";
import Checkout from "./pages/Checkout";
import ForgotPassword from "./pages/ForgotPassword";
import MyOrders from "./pages/MyOrders";
import Profile from "./pages/Profile.jsx";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ManageAdmins from "./pages/ManageAdmins";
import "./App.css";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancel from "./pages/PaymentCancel";
import DeliveryCenters from "./admin/DeliveryCenters";
import DeliveryManagerRoute from "./components/DeliveryManagerRoute";
import DeliveryLayout from "./delivery/DeliveryLayout";
import DeliveryDashboard from "./delivery/DeliveryDashboard";
import DeliveryOrders from "./delivery/DeliveryOrders";
import DeliveryProfile from "./delivery/DeliveryProfile";

export default function App() {
  console.log("APP COMPONENT IS RUNNING");
  return (
    <>
      <ScrollToTop />

      <Routes>

        {/* CUSTOMER WEBSITE */}
        <Route element={<WebsiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/shipping-policy" element={<ShippingPolicy />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/profile" element={<Profile />} />
          <Route  path="/payment-success" element={<PaymentSuccess />}/>
          <Route path="/payment-cancel" element={<PaymentCancel />}/>
        </Route>

        {/* LOGIN AND SIGNUP */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />

          <Route path="add-product" element={<AddProduct />} />

          <Route path="products" element={<ManageProducts />} />

          <Route path="orders" element={<Orders />} />

          {/* <Route path="users" element={<Users />} /> */}


          <Route
              path="users"
              element={
              <SuperAdminRoute>
              <Users />
              </SuperAdminRoute>
              }
          />

          <Route
            path="edit-product/:id"
            element={<EditProduct />}
          />

          {/* SUPER ADMIN ONLY */}
          <Route
            path="manage-admins"
            element={
              <SuperAdminRoute>
                <ManageAdmins />
              </SuperAdminRoute>
            }
          />

          {/* DELIVERY CENTER MANAGEMENT - SUPERADMIN ONLY */}
          <Route
          path="delivery-centers"
          element={
          <SuperAdminRoute>
          <DeliveryCenters />
          </SuperAdminRoute>
          }
        />

        </Route>





        {/* DELIVERY MANAGER DASHBOARD */}
        <Route
        path="/delivery"
        element={
        <DeliveryManagerRoute>
      <DeliveryLayout />
    </DeliveryManagerRoute>
  }
  >
  <Route index element={<DeliveryDashboard />} />
  <Route path="orders" element={<DeliveryOrders />} />
  <Route path="profile" element={<DeliveryProfile />} />

 
</Route>

        {/* PAGE NOT FOUND */}
        <Route
          path="*"
          element={
            <main className="page container">
              <h1>Page not found</h1>
            </main>
          }
        />

      </Routes>


      <ToastContainer
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
        toastClassName="jre-toast"
        bodyClassName="jre-toast-body"
        />
    </>
  );
}

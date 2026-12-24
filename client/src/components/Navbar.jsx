import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getItems } from "../utils/store";

import {
  Search,
  ShoppingCart,
  UserRound,
  UserCircle,
  ShoppingBag,
  LayoutDashboard,
  UserRoundX,
  Heart,
  Menu,
  X,
  MapPin,
  ChevronDown,
  Headphones,
  LogOut,
  Tag,
  Phone,
  Info,
  Grid3X3,
  Settings,
} from "lucide-react";

import "./Navbar.css";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const [wishlistCount, setWishlistCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);

  const categories = [
    "Electronics",
    "Home Appliances",
    "Lighting",
    "Solar Products",
    "Furniture",
    "Office Equipment",
  ];

  // Update cart, wishlist and user information
  useEffect(() => {
    const updateNavbar = () => {
      const wishlist = getItems("wishlist");
      const cart = getItems("cart");

      setWishlistCount(wishlist.length);

      setCartCount(
        cart.reduce(
          (total, item) => total + (item.quantity || 1),
          0
        )
      );

      setUser(
        JSON.parse(localStorage.getItem("user") || "null")
      );
    };

    updateNavbar();

    window.addEventListener("jre-store-update", updateNavbar);
    window.addEventListener("storage", updateNavbar);
    window.addEventListener("jre-auth-update", updateNavbar);

    return () => {
      window.removeEventListener("jre-store-update", updateNavbar);
      window.removeEventListener("storage", updateNavbar);
      window.removeEventListener("jre-auth-update", updateNavbar);
    };
  }, []);

  // Prevent background scrolling while drawer is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();

    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
      closeMenu();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    window.dispatchEvent(new Event("jre-auth-update"));

    setUser(null);
    closeMenu();
    navigate("/login");
  };

  const handleCategoryClick = (category) => {
    if (category === "All Categories") {
      navigate("/products");
    } else {
      navigate(
        `/products?category=${encodeURIComponent(category)}`
      );
    }

    closeMenu();
  };

  const isAdmin = user?.role === "admin";
  const isSuperAdmin = user?.role === "superadmin";

  return (
    <header className="jre-header">

      {/* Top information bar */}
      <div className="jre-topbar">
        <div className="topbar-left">
          <span>
            <MapPin size={14} />
            Delivering Across India
          </span>
        </div>

        <div className="topbar-right">
          <Link to="/contact">Contact Us</Link>
          <Link to="/about">About JRE</Link>

          <span>
            <Headphones size={14} />
            Customer Support
          </span>
        </div>
      </div>

      {/* Main navbar */}
      <div className="jre-mainbar">

        {/* Logo */}
        <Link to="/" className="jre-logo" onClick={closeMenu}>
          <img src="/images/logo.svg" alt="Jaanta Raja Enterprises" />
        </Link>

        {/* Search */}
        <form className="jre-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search for products, brands and more..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="submit" aria-label="Search products">
            <Search size={22} />
          </button>
        </form>

        {/* Desktop actions */}
        <div className="jre-actions">

          {user ? (
            <>
              {!isAdmin && !isSuperAdmin && (
                <Link
                  to="/my-orders"
                  className="jre-login-link my-orders-link"
                >
                  My Orders
                </Link>
              )}

              {/* Desktop profile dropdown */}
              <div className="jre-account-dropdown">
                <button
                  type="button"
                  className="jre-account-trigger"
                >
                  <UserRound size={20} />
                  <span>Profile</span>
                  <ChevronDown size={15} />
                </button>

                <div className="jre-dropdown-menu">

                  <div className="jre-profile-info">
                    <div className="jre-profile-avatar">
                      <UserRound size={30} />
                    </div>

                    <div className="jre-profile-details">
                      <h3>Hello, {user.name}</h3>
                      <p>{user.phone || user.email}</p>
                    </div>
                  </div>

                  {isAdmin || isSuperAdmin ? (
                    <Link
                      to="/admin"
                      className="jre-dropdown-item"
                    >
                      <LayoutDashboard size={19} />
                      <span>Admin Dashboard</span>
                    </Link>
                  ) : (
                    <Link
                      to="/my-orders"
                      className="jre-dropdown-item"
                    >
                      <ShoppingBag size={19} />
                      <span>My Orders</span>
                    </Link>
                  )}

                  <Link
                    to="/profile"
                    className="jre-dropdown-item"
                  >
                    <UserCircle size={19} />
                    <span>My Profile</span>
                  </Link>

                  {!isAdmin && !isSuperAdmin && (
                    <Link
                      to="/delete-account"
                      className="jre-dropdown-item"
                    >
                      <UserRoundX size={19} />
                      <span>Delete Account</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    className="jre-dropdown-item"
                    onClick={handleLogout}
                  >
                    <LogOut size={19} />
                    <span>Logout</span>
                  </button>

                </div>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="jre-login-link">
                Login
              </Link>

              <Link to="/signup" className="jre-signup-link">
                Sign Up
              </Link>
            </>
          )}

          {/* Wishlist */}
          <Link to="/wishlist" className="nav-action">
            <span className="nav-icon-wrapper">
              <Heart size={24} />

              {wishlistCount > 0 && (
                <span className="nav-count">
                  {wishlistCount}
                </span>
              )}
            </span>

            <span>Wishlist</span>
          </Link>

          {/* Cart */}
          <Link to="/cart" className="nav-action">
            <span className="nav-icon-wrapper">
              <ShoppingCart size={25} />

              {cartCount > 0 && (
                <span className="nav-count">
                  {cartCount}
                </span>
              )}
            </span>

            <span>Cart</span>
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMenuOpen((previous) => !previous)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="jre-mobile-drawer"
        >
          {menuOpen ? <X size={0}/> : <Menu size={26} />}
        </button>

      </div>

      {/* Desktop category navigation */}
      <nav className="jre-categorybar">
        <Link
          to="/products"
          className="all-category"
        >
          <Menu size={18} />
          All Categories
          <ChevronDown size={15} />
        </Link>

        {categories.map((category) => (
          <Link
            key={category}
            to={`/products?category=${encodeURIComponent(category)}`}
            className="category-link"
          >
            {category}
          </Link>
        ))}

        <Link
          to="/products?offer=true"
          className="deals-link"
        >
          Special Offers
        </Link>
      </nav>

      {/* Mobile drawer and overlay */}
      {menuOpen && (
        <>
          <button
            type="button"
            className="jre-mobile-overlay"
            aria-label="Close navigation menu"
            onClick={closeMenu}
          />

          <aside
            className="jre-mobile-drawer"
            id="jre-mobile-drawer"
          >

            {/* Drawer header */}
            <div className="jre-drawer-header">
              <div className="jre-drawer-user">
                <div className="jre-drawer-avatar">
                  <UserRound size={27} />
                </div>

                <div>
                  <h3>
                    {user ? `Hello, ${user.name}` : "Welcome to JRE"}
                  </h3>

                  <p>
                    {user
                      ? user.email || user.phone || "Welcome back"
                      : "Login to access your account"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="jre-drawer-close"
                onClick={closeMenu}
                aria-label="Close menu"
              >
                <X size={24} />
              </button>
            </div>

            {/* Account section */}
            <div className="jre-drawer-section">
              <h4>My Account</h4>

              {user ? (
                <>
                  {(isAdmin || isSuperAdmin) ? (
                    <Link to="/admin" onClick={closeMenu}>
                      <LayoutDashboard size={19} />
                      Admin Dashboard
                    </Link>
                  ) : (
                    <>
                      <Link to="/profile" onClick={closeMenu}>
                        <UserCircle size={19} />
                        My Profile
                      </Link>

                      <Link to="/my-orders" onClick={closeMenu}>
                        <ShoppingBag size={19} />
                        My Orders
                      </Link>

                      {/* <Link to="/delete-account" onClick={closeMenu}>
                        <UserRoundX size={19} />
                        Delete Account
                      </Link> */}
                    </>
                  )}

                  {isSuperAdmin && (
                    <Link
                      to="/admin/manage-admins"
                      onClick={closeMenu}
                    >
                      <Settings size={19} />
                      Manage Admins
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link to="/login" onClick={closeMenu}>
                    <UserRound size={19} />
                    Login
                  </Link>

                  <Link to="/signup" onClick={closeMenu}>
                    <UserCircle size={19} />
                    Create Account
                  </Link>
                </>
              )}

              <Link to="/wishlist" onClick={closeMenu}>
                <Heart size={19} />
                My Wishlist
                {wishlistCount > 0 && (
                  <span className="jre-drawer-count">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link to="/cart" onClick={closeMenu}>
                <ShoppingCart size={19} />
                My Cart
                {cartCount > 0 && (
                  <span className="jre-drawer-count">
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>

            {/* Shop categories */}
            <div className="jre-drawer-section">
              <h4>Shop By Category</h4>

              <Link
                to="/products"
                onClick={closeMenu}
              >
                <Grid3X3 size={19} />
                All Categories
              </Link>

              {categories.map((category) => (
                <Link
                  key={category}
                  to={`/products?category=${encodeURIComponent(category)}`}
                  onClick={closeMenu}
                >
                  <ShoppingBag size={19} />
                  {category}
                </Link>
              ))}
            </div>

            {/* More options */}
            <div className="jre-drawer-section">
              <h4>More</h4>

              <Link
                to="/products?offer=true"
                onClick={closeMenu}
              >
                <Tag size={19} />
                Special Offers
              </Link>

              <Link to="/about" onClick={closeMenu}>
                <Info size={19} />
                About JRE
              </Link>

              <Link to="/contact" onClick={closeMenu}>
                <Phone size={19} />
                Contact Us
              </Link>

              <Link to="/contact" onClick={closeMenu}>
                <Headphones size={19} />
                Customer Support
              </Link>
            </div>

            {/* Logout */}
            {user && (
              <div className="jre-drawer-section jre-drawer-bottom">
                <button
                  type="button"
                  className="jre-drawer-logout"
                  onClick={handleLogout}
                >
                  <LogOut size={19} />
                  Logout
                </button>
              </div>
            )}

          </aside>
        </>
      )}

    </header>
  );
}

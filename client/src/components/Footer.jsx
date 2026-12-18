import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
  Twitter,
  MapPin,
  Phone,
  Mail,
  ArrowUp,
  ShieldCheck,
  Truck,
  Headset,
  BadgeCheck,
  CreditCard,
  Building2,
  Package,
  Send,
} from "lucide-react";
import "./Footer.css";

export default function Footer() {
  const [email, setEmail] = useState("");

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    alert("Newsletter form is ready. Connect it to your backend to save subscribers.");
    setEmail("");
  };

  return (
    <footer className="jre-footer">

      {/* Newsletter */}
      <section className="footer-newsletter">
        <div className="newsletter-content">
          <div>
            <h2>Stay Connected with JRE!</h2>
            <p>
              Get updates about new products, exclusive offers
              and the latest business solutions.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="newsletter-form">
            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit">
              Subscribe <Send size={16} />
            </button>
          </form>
        </div>
      </section>

      {/* Benefits */}
      <section className="footer-benefits">
        <div className="benefit-item">
          <BadgeCheck />
          <div>
            <h4>Quality Products</h4>
            <p>Explore a wide range of products</p>
          </div>
        </div>

        <div className="benefit-item">
          <Truck />
          <div>
            <h4>Convenient Delivery</h4>
            <p>Delivery information and assistance</p>
          </div>
        </div>

        <div className="benefit-item">
          <Headset />
          <div>
            <h4>Customer Support</h4>
            <p>We're here to help you</p>
          </div>
        </div>

        <div className="benefit-item">
          <ShieldCheck />
          <div>
            <h4>Trusted Shopping</h4>
            <p>Shop with confidence</p>
          </div>
        </div>
      </section>

      {/* Main Footer */}
      <section className="footer-main">

        <div className="footer-column">
          <h3>Get to Know Us</h3>
          <Link to="/about">About JRE</Link>
          <Link to="/about">Our Mission & Vision</Link>
          <Link to="/about">Why Choose JRE?</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/about">Our Business Network</Link>
        </div>

        <div className="footer-column">
          <h3>Shop by Category</h3>
          <Link to="/products?category=Electronics">Electronics</Link>
          <Link to="/products?category=Home Appliances">Home Appliances</Link>
          <Link to="/products?category=Lighting">Lighting</Link>
          <Link to="/products?category=Solar Products">Solar Products</Link>
          <Link to="/products?category=Furniture">Furniture</Link>
          <Link to="/products?category=Office Equipment">Office Equipment</Link>
          <Link to="/products">View All Products</Link>
        </div>

        <div className="footer-column">
          <h3>Buyer Services</h3>
          <Link to="/products">Browse Products</Link>
          <Link to="/cart">My Cart</Link>
          <Link to="/wishlist">My Wishlist</Link>
          <Link to="/orders">Track Your Order</Link>
          <Link to="/shipping-policy">Delivery Information</Link>
          <Link to="/returns">Returns & Refunds</Link>
        </div>

        <div className="footer-column">
          <h3>Business Solutions</h3>
          <Link to="/bulk-orders">Bulk Orders</Link>
          <Link to="/government-supplies">Government Supplies</Link>
          <Link to="/corporate-orders">Corporate Purchasing</Link>
          <Link to="/quotation">Request a Quotation</Link>
          <Link to="/business-partner">Become a Business Partner</Link>
          <Link to="/contact">Institutional Orders</Link>
        </div>

        <div className="footer-column">
          <h3>Help & Support</h3>
          <Link to="/contact">Help Center</Link>
          <Link to="/faq">Frequently Asked Questions</Link>
          <Link to="/contact">Customer Support</Link>
          <Link to="/contact">Report an Issue</Link>
          <Link to="/contact">Feedback</Link>
          <Link to="/contact">Payment Assistance</Link>
        </div>

        <div className="footer-column">
          <h3>Policies & Legal</h3>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms">Terms & Conditions</Link>
          <Link to="/shipping-policy">Shipping Policy</Link>
          <Link to="/returns">Return & Refund Policy</Link>
          <Link to="/cancellation">Cancellation Policy</Link>
          <Link to="/warranty">Warranty Information</Link>
        </div>

      </section>

      {/* Brand and Contact */}
      <section className="footer-brand-section">

        <div className="footer-brand">
          <h2>JRE<span>.</span></h2>
          <h4>JAANTA RAJA ENTERPRISES</h4>
          <p>
            Your destination for electronics, home appliances,
            lighting, solar products, furniture and office equipment.
          </p>

          <div className="footer-socials">
            <a href="#" aria-label="Facebook"><Facebook /></a>
            <a href="#" aria-label="Instagram"><Instagram /></a>
            <a href="#" aria-label="LinkedIn"><Linkedin /></a>
            <a href="#" aria-label="Twitter"><Twitter /></a>
            <a href="#" aria-label="YouTube"><Youtube /></a>
          </div>
        </div>

        <div className="footer-contact">
          <h3>Get in Touch</h3>

          <p>
            <MapPin />
            Jaanta Raja Enterprises, India
          </p>

          <p>
            <Phone />
            +91 XXXXX XXXXX
          </p>

          <p>
            <Mail />
            support@jre.com
          </p>
        </div>

        <div className="footer-business">
          <h3>For Business Enquiries</h3>
          <p>
            <Building2 />
            Corporate & Institutional Orders
          </p>
          <p>
            <Package />
            Bulk Product Requirements
          </p>
          <p>
            <Mail />
            business@jre.com
          </p>
        </div>

      </section>

      {/* Payment and Security */}
      <section className="footer-payment">
        <div>
          <h4>Payment Information</h4>
          <div className="payment-methods">
            <span><CreditCard /> Cards</span>
            <span>UPI</span>
            <span>Net Banking</span>
          </div>
        </div>

        <div className="footer-security">
          <ShieldCheck />
          <div>
            <h4>Shopping Information</h4>
            <p>Review our payment, delivery and privacy policies.</p>
          </div>
        </div>
      </section>

      {/* Back to Top */}
      <button className="footer-back-top" onClick={scrollToTop}>
        <ArrowUp size={17} /> Back to Top
      </button>

      {/* Copyright */}
      <section className="footer-bottom">
        <div className="footer-bottom-links">
          <Link to="/privacy-policy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/shipping-policy">Shipping</Link>
          <Link to="/returns">Returns</Link>
        </div>

        <p>
          © {new Date().getFullYear()} Jaanta Raja Enterprises.
          All Rights Reserved.
        </p>

        <p className="footer-tagline">
          Quality Products. Trusted Service. Better Business.
        </p>
      </section>

    </footer>
  );
}

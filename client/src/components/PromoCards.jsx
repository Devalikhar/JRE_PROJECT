import { Link } from "react-router-dom";
import "./PromoCards.css";

const promotions = [
  {
    title: "Upgrade Your Entertainment",
    description: "Discover the latest TVs, speakers and smart gadgets.",
    category: "Electronics",
    image: "/images/electronics.jpg",
  },
  {
    title: "Smart Living Starts Here",
    description: "Explore modern home appliances for your home.",
    category: "Home Appliances",
    image: "/images/appliances.jpg",
  },
  {
    title: "Power Your Future",
    description: "Choose energy-efficient solar solutions.",
    category: "Solar Products",
    image: "/images/solar.jpg",
  },
  {
    title: "Illuminate Your Space",
    description: "Discover stylish and energy-saving LED lights.",
    category: "Lighting",
    image: "/images/lighting.jpg",
  },
  {
    title: "Secure What Matters",
    description: "Explore CCTV cameras and security systems.",
    category: "Security Systems",
    image: "/images/security.jpg",
  },
  {
    title: "Upgrade Your Workspace",
    description: "Find comfortable office furniture.",
    category: "Furniture",
    image: "/images/furniture.jpg",
  },
];

export default function PromoCards() {
  return (
    <section className="promo-section">
      <div className="promo-heading">
        <h2>Explore Our Collections</h2>
        <p>Discover quality products for every need.</p>
      </div>

      <div className="promo-grid">
        {promotions.map((item, index) => (
          <div className="promo-card" key={index}>
            <img src={item.image} alt={item.title} />

            <div className="promo-overlay">
              <h3>{item.title}</h3>
              <p>{item.description}</p>

              <Link
                to={`/products?category=${encodeURIComponent(item.category)}`}
                className="promo-btn"
              >
                Shop Now →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

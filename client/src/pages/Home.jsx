import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { categories } from "../data/products";
import Hero from "../components/Hero";
import CategorySections from "../components/CategorySections";
import BestSellingProducts from "../components/BestSellingProducts";
export default function Home() {
  return (
    <>
      <Hero />

      <section className="explore-section">
        <div className="category-grid">
          {categories.map((category) => (
           <div className="category-card" key={category.id}>
              <Link
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="category-link"
              >
                <img
                  src={category.image}
                  alt={category.name}
                  loading="eager"  
                  decoding="async"

                />
              </Link>
            </div>
          ))}
        </div>
      </section>
<BestSellingProducts />
      <section className="category-products-section">
        <CategorySections />
      </section>

      <section className="cta-section container">
        <div>
          <span className="eyebrow">HAVE A REQUIREMENT?</span>
          <h2>Let's find the right product for your business.</h2>
          <p>
            Share your requirement and our team can help with product
            details and availability.
          </p>
        </div>

        <Link className="btn btn-primary" to="/contact">
          Send an enquiry <ArrowRight size={18} />
        </Link>
      </section>
    </>
  );
}

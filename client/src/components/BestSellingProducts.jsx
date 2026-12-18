import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { products } from "../data/products";
import "./BestSellingProducts.css";

export default function BestSellingProducts() {
  const sliderRef = useRef(null);

  // Get best-selling products
  const bestSelling = products.filter(
    (product) => product.bestSeller === true
  );

  // Fallback if bestSeller is not set
  const displayProducts = bestSelling.length
    ? bestSelling
    : products.slice(0, 8);

  const scroll = (direction) => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({
        left: direction === "left" ? -600 : 600,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className="best-selling-section">

      <div className="best-selling-header">
        <h2>Best Sellers of the Year</h2>
        <p>Discover products loved by our customers</p>
      </div>

      <div className="best-selling-wrapper">

        <button
          className="best-selling-arrow left"
          onClick={() => scroll("left")}
          aria-label="Previous products"
        >
          <ChevronLeft size={28} />
        </button>

        <div className="best-selling-slider" ref={sliderRef}>

          {displayProducts.map((product) => {
            const image = Array.isArray(product.image)
              ? product.image[0]
              : product.image || product.imageUrl;

            return (
              <div className="best-selling-card" key={product._id || product.id}>

                <div className="best-selling-image">
                  <img
                    src={image}
                    alt={product.name}
                    loading="lazy"
                  />

                  <div className="best-selling-price">
                    {product.monthlyPrice
                      ? `From ₹${Number(product.monthlyPrice).toLocaleString("en-IN")}/M*`
                      : `₹${Number(product.price).toLocaleString("en-IN")}`}
                  </div>
                </div>

                <h3>{product.name}</h3>

              </div>
            );
          })}

        </div>

        <button
          className="best-selling-arrow right"
          onClick={() => scroll("right")}
          aria-label="Next products"
        >
          <ChevronRight size={28} />
        </button>

      </div>
    </section>
  );
}

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import "./ProductsHero.css";

const getProductImage = (product) => {
  if (Array.isArray(product.image)) return product.image[0] || "";
  if (typeof product.image === "string") return product.image;
  if (Array.isArray(product.images)) return product.images[0] || "";
  return product.imageUrl || "";
};

export default function ProductsHero({
  products = [],
  selectedCategory = "",
}) {
  const slides = useMemo(() => {
    return products
      .filter((product) => getProductImage(product))
      .slice(0, 4);
  }, [products]);

  const [current, setCurrent] = useState(0);

  useEffect(() => {
    setCurrent(0);
  }, [selectedCategory, products.length]);

  useEffect(() => {
    if (slides.length <= 1) return;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) return null;

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const activeProduct = slides[current];
  const productName = activeProduct.name || activeProduct.title || "Featured Product";

  return (
    <section className="products-carousel">
      {slides.map((product, index) => (
        <div
          key={product._id || product.id || index}
          className={`products-carousel-slide ${
            current === index ? "active" : ""
          }`}
        >
          <div className="products-carousel-content">
            <span className="products-carousel-tag">
              JAANTA RAJA ENTERPRISES
            </span>

            <h1>
              {selectedCategory || "Explore Our Collection"}
            </h1>

            <h2>{product.name || product.title}</h2>

            <p>
              {product.description ||
                "Discover quality products at competitive prices."}
            </p>

            <span className="products-carousel-offer">
              QUALITY PRODUCTS • GREAT VALUE
            </span>

            <a href="#products-list" className="products-carousel-btn">
              Explore Products <ArrowRight size={18} />
            </a>
          </div>

          <div className="products-carousel-image">
            <img
              src={getProductImage(product)}
              alt={productName}
            />
          </div>
        </div>
      ))}

      {slides.length > 1 && (
        <>
          <button
            className="products-carousel-arrow products-carousel-prev"
            onClick={prevSlide}
            aria-label="Previous slide"
          >
            <ChevronLeft size={26} />
          </button>

          <button
            className="products-carousel-arrow products-carousel-next"
            onClick={nextSlide}
            aria-label="Next slide"
          >
            <ChevronRight size={26} />
          </button>

          <div className="products-carousel-dots">
            {slides.map((_, index) => (
              <button
                key={index}
                className={
                  current === index
                    ? "products-carousel-dot active"
                    : "products-carousel-dot"
                }
                onClick={() => setCurrent(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import "./Hero.css";

const slides = [
  {
    image: "/images/banner1.jpg",
    tag: "UPGRADE YOUR LIFESTYLE",
    title: "Electronics",
    description: "Discover the latest electronics at amazing prices.",
    offer: "UP TO 50% OFF",
    category: "Electronics",
  },
  {
    image: "/images/banner2.jpg",
    tag: "MAKE LIFE EASIER",
    title: "Home Appliances",
    description: "Smart appliances for your modern home.",
    offer: "SPECIAL OFFERS",
    category: "Home Appliances",
  },
  {
    image: "/images/banner3.jpg",
    tag: "BRIGHTEN YOUR WORLD",
    title: "Lighting Solutions",
    description: "Discover innovative lighting for every space.",
    offer: "BEST DEALS",
    category: "Lighting",
  },
  {
    image: "/images/banner4.jpg",
    tag: "POWER YOUR FUTURE",
    title: "Solar Products",
    description: "Switch to smarter and cleaner energy solutions.",
    offer: "EXPLORE NOW",
    category: "Solar Products",
  },
];

export default function Hero() {
  const [current, setCurrent] = useState(0);

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrent((prev) =>
      (prev - 1 + slides.length) % slides.length
    );
  };

  useEffect(() => {
    const timer = setInterval(nextSlide, 4000);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="hero-section">

      {slides.map((slide, index) => (
        <div
          key={index}
          className={`hero-slide ${
            current === index ? "active" : ""
          }`}
          style={{
            backgroundImage: `url(${slide.image})`,
          }}
        >
          <div className="hero-overlay">
            <div className="hero-text">

              <span className="hero-tag">
                {slide.tag}
              </span>

              <h1>{slide.title}</h1>

              <p>{slide.description}</p>

              <h2>{slide.offer}</h2>

              <button
                onClick={() =>
                  window.location.href =
                    `/products?category=${encodeURIComponent(slide.category)}`
                }
              >
                Explore Now <ArrowRight size={19} />
              </button>

            </div>
          </div>
        </div>
      ))}

      <button
        className="hero-arrow hero-prev"
        onClick={prevSlide}
        aria-label="Previous slide"
      >
        <ChevronLeft size={28} />
      </button>

      <button
        className="hero-arrow hero-next"
        onClick={nextSlide}
        aria-label="Next slide"
      >
        <ChevronRight size={28} />
      </button>

      <div className="hero-dots">
        {slides.map((_, index) => (
          <button
            key={index}
            className={current === index ? "dot active-dot" : "dot"}
            onClick={() => setCurrent(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

    </section>
  );
}

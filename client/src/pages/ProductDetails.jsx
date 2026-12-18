import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { products as staticProducts } from "../data/products";

import {
  ChevronRight,
  Truck,
  ShieldCheck,
  Headphones,
  CheckCircle,
  Package,
  ArrowLeft,
  Star
} from "lucide-react";

import ProductCard from "../components/ProductCard";
import ProductReviews from "../components/ProductReviews";
import ProductPurchaseInfo from "../components/ProductPurchaseInfo";

import "./ProductDetails.css";
import {
  ProductDetailsSkeleton
} from "../components/skeletons/Skeletons";

export default function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeImage, setActiveImage] = useState("");
  const [activeTab, setActiveTab] = useState("description");
  const [selectedImage, setSelectedImage] = useState(0);

useEffect(() => {
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      // First check whether the product exists in products.js
      const staticProduct = staticProducts.find(
        (item) => String(item.id) === String(id)
      );

      // Fetch admin-added products
      const allResponse = await fetch(
        "https://jre-project.onrender.com/api/products"
      );

      const allData = await allResponse.json();

      if (!allResponse.ok) {
        throw new Error("Failed to load products");
      }

      const dbProducts = allData.products || [];

      if (staticProduct) {
        setProduct(staticProduct);
        setAllProducts([...staticProducts, ...dbProducts]);

        setActiveImage(
          staticProduct.image?.length
            ? staticProduct.image[0]
            : staticProduct.image || staticProduct.imageUrl || ""
        );
      } else {
        // Product is from MongoDB
        const productResponse = await fetch(
          `https://jre-project.onrender.com/api/products/${id}`
        );

        const productData = await productResponse.json();

        if (!productResponse.ok) {
          throw new Error(
            productData.message || "Product not found"
          );
        }

        const currentProduct = productData.product;

        setProduct(currentProduct);
        setAllProducts([...staticProducts, ...dbProducts]);

        setActiveImage(
          currentProduct.images?.length
            ? currentProduct.images[0]
            : currentProduct.image || ""
        );
      }

      setActiveTab("description");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  fetchData();
}, [id]);

 
// Product images
const productImages = Array.isArray(product?.image)
  ? product.image.filter(
      (url) => typeof url === "string" && url.trim() !== ""
    )
  : typeof product?.image === "string" && product.image.trim()
  ? [product.image]
  : Array.isArray(product?.images)
  ? product.images.filter(
      (url) => typeof url === "string" && url.trim() !== ""
    )
  : product?.imageUrl
  ? [product.imageUrl]
  : [];
  // Related products
  const relatedProducts = product
    ? allProducts
        .filter(
          (item) =>
        //    
        item._id !== product._id &&
item.id !== product.id &&
item.category === product.category
        )
        .slice(0, 4)
    : [];

 
  // Loading
  if (loading) {
      return <ProductDetailsSkeleton />;

  }

  // Error
  if (error || !product) {
    return (
      <div className="product-not-found">
        <Package size={50} />
        <h2>Product Not Found</h2>
        <p>{error || "Sorry, this product is not available."}</p>

        <Link to="/products" className="back-products-btn">
          <ArrowLeft size={17} />
          Back to Products
        </Link>
      </div>
    );
  }


  return (
    <main className="product-details-page">

      {/* BREADCRUMB */}
      <nav className="product-breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} />

        <Link to="/products">Shop</Link>
        <ChevronRight size={14} />

        <Link
          to={`/products?category=${encodeURIComponent(product.category)}`}
        >
          {product.category}
        </Link>

        <ChevronRight size={14} />

        <span>{product.name}</span>
      </nav>

      {/* MAIN PRODUCT SECTION */}
      <section className="product-main-container">

<div className="product-gallery">

  <div className="product-thumbnails">
    {productImages.map((img, index) => (
      <button
        key={index}
        type="button"
        className={`product-thumbnail ${
          selectedImage === index ? "active" : ""
        }`}
        onClick={() => setSelectedImage(index)}
      >
        <img src={img} alt={`${product.name} ${index + 1}`} />
      </button>
    ))}
  </div>

  <div className="product-main-image">
    {productImages.length > 0 ? (
      <img
        src={productImages[selectedImage] || productImages[0]}
        alt={product.name}
        onError={(e) => {
          console.log("MAIN IMAGE FAILED:", e.currentTarget.src);
        }}
      />
    ) : (
      <div className="no-product-image">
        <Package size={55} />
        <p>Product image unavailable</p>
      </div>
    )}
  </div>

</div>

        {/* RIGHT: PURCHASE INFORMATION */}
        <div className="product-information">
          <ProductPurchaseInfo product={product} />
        </div>

      </section>

      {/* DELIVERY AND SERVICES */}
      <section className="product-service-strip">

        <div className="product-service-item">
          <Truck size={23} />
          <div>
            <h4>Free Delivery</h4>
            <p>Delivery service available on purchase</p>
          </div>
        </div>

        <div className="product-service-item">
          <ShieldCheck size={23} />
          <div>
            <h4>Secure Payments</h4>
            <p>Safe and secure payment options</p>
          </div>
        </div>

        <div className="product-service-item">
          <Headphones size={23} />
          <div>
            <h4>Customer Support</h4>
            <p>We're here to help you</p>
          </div>
        </div>

      </section>

      {/* PRODUCT TABS */}
      <section className="product-tabs-section">

        <div className="product-tabs">

          <button
            className={activeTab === "description" ? "active" : ""}
            onClick={() => setActiveTab("description")}
          >
            Description
          </button>

          <button
            className={activeTab === "specifications" ? "active" : ""}
            onClick={() => setActiveTab("specifications")}
          >
            Additional Information
          </button>

          <button
            className={activeTab === "reviews" ? "active" : ""}
            onClick={() => setActiveTab("reviews")}
          >
            Reviews
            {product.totalReviews > 0 && (
              <span> ({product.totalReviews})</span>
            )}
          </button>

        </div>

        <div className="product-tab-content">

          {/* DESCRIPTION TAB */}
          {activeTab === "description" && (
            <div className="description-tab">

              <h2>About This Product</h2>

              <p className="product-full-description">
                {product.detailedDescription ||
                  product.description ||
                  "Product information will be updated soon."}
              </p>

              {product.highlights?.length > 0 && (
                <div className="tab-content-section">
                  <h3>Product Highlights</h3>

                  <div className="product-highlights-grid">
                    {product.highlights.map((item, index) => (
                      <div
                        className="product-highlight-item"
                        key={index}
                      >
                        <CheckCircle size={17} />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {product.boxContents?.length > 0 && (
                <div className="tab-content-section">
                  <h3>What's in the Box?</h3>

                  <ul className="product-box-contents">
                    {product.boxContents.map((item, index) => (
                      <li key={index}>
                        <CheckCircle size={15} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {product.warranty && (
                <div className="tab-content-section">
                  <h3>Warranty & Support</h3>

                  <div className="product-warranty-card">
                    <ShieldCheck size={25} />

                    <div>
                      <strong>{product.warranty.duration}</strong>
                      <p>{product.warranty.type}</p>
                    </div>
                  </div>
                </div>
              )}

              {product.faqs?.length > 0 && (
                <div className="tab-content-section">
                  <h3>Frequently Asked Questions</h3>

                  <div className="product-faq-list">
                    {product.faqs.map((faq, index) => (
                      <details
                        key={index}
                        className="product-faq-item"
                      >
                        <summary>{faq.question}</summary>
                        <p>{faq.answer}</p>
                      </details>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* SPECIFICATIONS TAB */}
          {activeTab === "specifications" && (
            <div className="specifications-tab">

              <h2>Product Specifications</h2>

              {product.specificationSections?.length > 0 ? (
                product.specificationSections.map((section, index) => (
                  <div className="specification-group" key={index}>
                    <h3>{section.title}</h3>

                    <div className="specification-table">
                      {section.details.map((detail, i) => (
                        <div className="specification-row" key={i}>
                          <span>{detail[0]}</span>
                          <strong>{detail[1]}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : product.specifications ? (
                <p>{product.specifications}</p>
              ) : (
                <p>Specifications are not available for this product.</p>
              )}

            </div>
          )}

          {/* REVIEWS TAB */}
          {activeTab === "reviews" && (
            <div className="reviews-tab">

              <div className="reviews-tab-heading">
                <h2>Customer Reviews</h2>

                {product.totalRatings > 0 && (
                  <div className="product-rating-summary">
                    <Star size={20} fill="#f5a623" color="#f5a623" />

                    <strong>{product.rating} / 5</strong>

                    <span>
                      ({product.totalRatings} Ratings)
                    </span>
                  </div>
                )}
              </div>

              <ProductReviews
                productId={product._id}
                productRating={{
                  average: product.rating || 0,
                  total: product.totalRatings || 0,
                  distribution: Object.fromEntries(
                    (product.ratingDistribution || []).map((item) => [
                      item.stars,
                      item.count
                    ])
                  )
                }}
              />

            </div>
          )}

        </div>

      </section>

      {/* RELATED PRODUCTS */}
      <section className="related-products">

        <div className="related-products-heading">
          <div>
            <h2>Related Products</h2>
            <p>Explore more products you may like</p>
          </div>

          <Link to="/products">
            View All Products <ChevronRight size={17} />
          </Link>
        </div>

        <div className="related-products-grid">

         {relatedProducts.length > 0 ? (
  relatedProducts.map((item) => (
    <ProductCard
      key={item._id || item.id}
      product={item}
    />
  ))
) : (
  <p>No similar products available.</p>
)}

        </div>

      </section>

    </main>
  );
}


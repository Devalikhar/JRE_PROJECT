import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { products as staticProducts } from "../data/products";
import ProductCard from "./ProductCard";
import "./CategorySections.css";
import { ProductsSkeleton } from "./skeletons/Skeletons";

const categories = [
  "Electronics",
  "Home Appliances",
  "Lighting",
  "Solar Products",
  "Furniture",
  "Office Equipment",
];

export default function CategorySections() {
  
  const [dbProducts, setDbProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/products`
        );

        const data = await response.json();
        console.log("Admin products:", data.products);

        data.products?.forEach((product) => {
        console.log("Product:", product.name);
        console.log("Image:", product.image);
        console.log("Images:", product.images);
        });

        if (response.ok) {
          setDbProducts(data.products || []);
          
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      }finally {
      setLoading(false);
    }
    };

    fetchProducts();
  }, []);

  // Combine static products and admin-added products
  const allProducts = [...staticProducts, ...dbProducts];

  if (loading) {
      return <ProductsSkeleton count={8} />;
  }
  return (
    <div className="category-sections">
      {categories.map((category) => {
        const categoryProducts = allProducts
          .filter(
            (product) =>
              product.category?.toLowerCase() === category.toLowerCase()
          )
          .slice(0, 8);

        if (categoryProducts.length === 0) return null;

        return (
          <section className="category-product-section" key={category}>
            <div className="category-section-header">
              <div>
                <h2>{category}</h2>
                <p>Explore our {category} collection</p>
              </div>

              <Link
                to={`/products?category=${encodeURIComponent(category)}`}
                className="category-view-all"
              >
                View All →
              </Link>
            </div>

            <div className="category-product-slider">
              {categoryProducts.map((product) => (
                <div
                  className="category-product-item"
                  key={product._id || product.id}
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

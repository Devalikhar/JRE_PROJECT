import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import ProductsHero from "../components/ProductsHero";
import {
  ProductsSkeleton
} from "../components/skeletons/Skeletons";

const getProductImage = (product) => {
  if (Array.isArray(product.image)) {
    return product.image[0] || "";
  }

  return (
    product.image ||
    product.imageUrl ||
    product.images?.[0] ||
    ""
  );
};


function Products() {
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const selectedCategory = searchParams.get("category") || "";
  const searchTerm = searchParams.get("search") || "";
  const showOffers = searchParams.get("offer") === "true";

  // Fetch all products from MongoDB
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "https://jre-project.onrender.com/api/products"
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load products");
        }

        setProducts(data.products || []);
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const productCategory = (product.category || "")
        .trim()
        .toLowerCase();

      const selected = selectedCategory.trim().toLowerCase();

      const matchesCategory =
        !selected || productCategory === selected;

      const productName = (
        product.name || product.title || ""
      ).toLowerCase();

      const matchesSearch =
        !searchTerm ||
        productName.includes(searchTerm.toLowerCase());

      const matchesOffer =
        !showOffers ||
        Number(product.originalPrice) > Number(product.price);

      return (
        matchesCategory &&
        matchesSearch &&
        matchesOffer
      );
    });
  }, [products, selectedCategory, searchTerm, showOffers]);




  return (
    <div className="products-page">
      <ProductsHero
      products={filteredProducts}
      selectedCategory={selectedCategory}
    />
      <h2 style={{ marginLeft: "5rem" }}>
        {selectedCategory ||
          (showOffers
            ? "Special Offers"
            : searchTerm
            ? "Search Results"
            : "All Products")}
      </h2>


{loading ? (
  <ProductsSkeleton count={8} />
) : error ? (
  <p>{error}</p>
) : (
  <>
    <div className="jre-products-grid">
      {filteredProducts.map((product) => (
        <ProductCard
          key={product._id}
          product={product}
        />
      ))}
    </div>

    {filteredProducts.length === 0 && (
      <p>No products found.</p>
    )}
  </>
)}

    </div>
  );
}

export default Products;






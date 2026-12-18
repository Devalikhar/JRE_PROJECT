import { products } from "./products";
import { productDetailsData } from "./ProductDetailsData";
import { productImages } from "./productImages";

export const getProductDetails = (id) => {
  const product = products.find(
    item => String(item.id) === String(id)
  );

  if (!product) return null;

  const extra = productDetailsData[product.id] || {};

  const rawSpecifications = Array.isArray(product.specifications)
    ? product.specifications
    : typeof product.specifications === "string"
      ? product.specifications.split(",").map(item => item.trim())
      : [];

  const specificationSections =
    extra.specificationSections ||
    (rawSpecifications.length
      ? [{
          title: "Product Specifications",
          details: rawSpecifications.map((item, index) => [
            `Feature ${index + 1}`,
            item
          ])
        }]
      : []);

  return {
  //   ...product,
  //   ...extra,
  //   images: product.images?.length
  //     ? product.images
  //     : [product. || product.image].filter(Boolean),
  //   highlights: extra.highlights?.length
  // ? extra.highlights
  // : rawSpecifications,
  //   specificationSections,
  //   boxContents: extra.boxContents || [],
  //   faqs: extra.faqs || [],
  //   reviews: extra.reviews || [],
  //   rating: extra.rating ?? 0,
  //   totalRatings: extra.totalRatings ?? 0,
  //   totalReviews: extra.totalReviews ?? 0,
  //   ratingDistribution: extra.ratingDistribution || []
   ...product,
    images:
      productImages[product.id] ||
      product.images ||
      (product.image ? [product.image] : []),
  };
};


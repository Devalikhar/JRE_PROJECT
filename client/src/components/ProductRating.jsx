import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import "./ProductRating.css";

export default function ProductRating({ productId }) {
  const [ratingData, setRatingData] = useState({
    average: 0,
    count: 0,
  });

  useEffect(() => {
    const loadRating = () => {
      const reviews = JSON.parse(
        localStorage.getItem(`reviews_${productId}`) || "[]"
      );

      if (reviews.length === 0) {
        setRatingData({ average: 0, count: 0 });
        return;
      }

      const total = reviews.reduce(
        (sum, review) => sum + Number(review.rating || 0),
        0
      );

      setRatingData({
        average: total / reviews.length,
        count: reviews.length,
      });
    };

    loadRating();

   window.addEventListener("storage", loadRating);

    window.addEventListener("reviewsUpdated", loadRating);

    
    return () => {
      window.removeEventListener("storage", loadRating);
      window.removeEventListener("reviewsUpdated", loadRating);

    };
  }, [productId]);

  if (ratingData.count === 0) {
        return null;

  }

  return (
    <div className="product-rating">
      <span className="rating-number">
        {ratingData.average.toFixed(1)}
      </span>

      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={15}
            fill={
              star <= Math.round(ratingData.average)
                ? "#f5a623"
                : "none"
            }
            color="#f5a623"
          />
        ))}
      </div>

      <small>({ratingData.count})</small>
    </div>
  );
}

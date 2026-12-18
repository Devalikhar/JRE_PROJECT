import { useState } from "react";
import { Star, PenLine, X } from "lucide-react";
import "./ProductReviews.css";

export default function ProductReviews({ productId, productRating }) {
  const storageKey = `reviews_${productId}`;

  const [reviews, setReviews] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "[]");
    } catch {
      return [];
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  // Initial product ratings
  const initialTotal = Number(productRating?.total) || 0;
  const initialAverage = Number(productRating?.average) || 0;
  const initialDistribution = productRating?.distribution || {};

  // Calculate new ratings using initial data + submitted reviews
  const newReviewCount = reviews.length;
  const totalRatings = initialTotal + newReviewCount;

  const totalRatingValue =
    initialAverage * initialTotal +
    reviews.reduce((sum, review) => sum + Number(review.rating), 0);

  const averageRating =
    totalRatings > 0
      ? (totalRatingValue / totalRatings).toFixed(1)
      : "0.0";

  // Calculate star-wise distribution
  const ratingDistribution = {};

  [1, 2, 3, 4, 5].forEach((star) => {
    const initialCount = Number(initialDistribution[star]) || 0;

    const newCount = reviews.filter(
      (review) => Number(review.rating) === star
    ).length;

    ratingDistribution[star] = initialCount + newCount;
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim() || !comment.trim()) {
      alert("Please enter your name and review.");
      return;
    }

    const newReview = {
      id: Date.now(),
      name: name.trim(),
      rating: Number(rating),
      comment: comment.trim(),
      date: new Date().toLocaleDateString("en-IN"),
    };

    const updatedReviews = [newReview, ...reviews];

    setReviews(updatedReviews);
    localStorage.setItem(storageKey, JSON.stringify(updatedReviews));

    setName("");
    setRating(5);
    setComment("");
    setShowForm(false);
  };

  return (
    <section className="customer-reviews">

      {/* DYNAMIC RATINGS SUMMARY */}
      <div className="ratings-summary">
        <h2>Ratings & Reviews</h2>

        <div className="ratings-overview">

          <div className="average-rating">
            <div className="average-rating-value">
              <strong>{averageRating}</strong>
              <Star size={19} fill="#f5a623" color="#f5a623" />
            </div>

            <span>{totalRatings} ratings</span>
          </div>

          <div className="rating-bars">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = ratingDistribution[star] || 0;

              const percentage =
                totalRatings > 0
                  ? (count / totalRatings) * 100
                  : 0;

              return (
                <div className="rating-bar-row" key={star}>

                  <span className="rating-star-label">
                    {star}
                    <Star
                      size={12}
                      fill="#f5a623"
                      color="#f5a623"
                    />
                  </span>

                  <div className="rating-bar-track">
                    <div
                      className="rating-bar-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <span className="rating-count">{count}</span>

                </div>
              );
            })}
          </div>

        </div>

        <p className="average-rating-caption">
          Average rating of <strong>{averageRating} out of 5</strong>
          {" "}from {totalRatings} customers.
        </p>
      </div>

      {/* CUSTOMER REVIEWS HEADING */}
      <div className="review-heading">
        <h2>Customer Reviews</h2>

        <button
          className="write-review-btn"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? <X size={16} /> : <PenLine size={16} />}
          {showForm ? "Cancel" : "Write a Review"}
        </button>
      </div>

      {/* REVIEW FORM */}
      {showForm && (
        <form className="review-form" onSubmit={handleSubmit}>
          <h3>Share Your Experience</h3>

          <label>Your Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            required
          />

          <label>Your Rating</label>

          <div className="review-star-input">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={25}
                fill={star <= rating ? "#f5a623" : "none"}
                color="#f5a623"
                onClick={() => setRating(star)}
                style={{ cursor: "pointer" }}
              />
            ))}
          </div>

          <label>Your Review</label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write your product experience..."
            rows="4"
            required
          />

          <button type="submit" className="submit-review-btn">
            Submit Review
          </button>
        </form>
      )}

      {/* CUSTOMER REVIEW LIST */}
      <div className="review-list">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <div className="review-card" key={review.id}>

              <div className="review-user-info">
                <strong>{review.name}</strong>
                <span>{review.date}</span>
              </div>

              <div className="review-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={14}
                    fill={
                      star <= review.rating ? "#f5a623" : "none"
                    }
                    color="#f5a623"
                  />
                ))}
              </div>

              <p>{review.comment}</p>
            </div>
          ))
        ) : (
          <p className="no-reviews">
            No customer reviews yet. Be the first to review this product.
          </p>
        )}
      </div>

    </section>
  );
}


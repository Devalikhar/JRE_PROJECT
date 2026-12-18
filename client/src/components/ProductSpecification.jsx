import "./ProductSpecifications.css";

export default function ProductSpecifications({ product }) {
  if (!product) return null;

  return (
    <div className="product-extra-details">

      {/* SPECIFICATIONS */}
      <section className="specifications-section">
        <h2>Specifications</h2>

        {product.specificationSections?.map((section, index) => (
          <div className="spec-group" key={index}>
            <h3>{section.title}</h3>

            <div className="spec-table">
              {section.details.map(([label, value], i) => (
                <div className="spec-row" key={i}>
                  <div className="spec-label">{label}</div>
                  <div className="spec-value">{value}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* REVIEWS */}
      <section className="reviews-section">
        <h2>Reviews & Ratings</h2>

        <p className="review-subtitle">
          ({product.totalRatings} Ratings & {product.totalReviews} Reviews)
        </p>

        <div className="rating-overview">
          <div className="overall-rating">
            <strong>{product.rating} / 5</strong>
            <div className="rating-stars">★★★★★</div>
            <span>Overall Rating</span>
          </div>

          <div className="rating-breakdown">
            {product.ratingDistribution?.map((item) => (
              <div className="rating-line" key={item.stars}>
                <span>{item.stars} ★</span>
                <div className="rating-bar">
                  <div
                    className="rating-fill"
                    style={{
                      width: `${
                        product.totalRatings
                          ? (item.count / product.totalRatings) * 100
                          : 0
                      }%`
                    }}
                  />
                </div>
                <span>{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="customer-reviews">
          <h3>Customer Ratings</h3>

          {product.reviews?.map((review, index) => (
            <div className="customer-review" key={index}>
              <h4>{review.name}</h4>

              <p>{review.location}</p>

              <span>{review.date}</span>

              {review.certifiedBuyer && (
                <div className="certified-buyer">
                  <span>✓</span> Certified Buyer
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}

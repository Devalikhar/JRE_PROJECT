import "./OrderSkeleton.css";

export default function OrderSkeleton() {
  return (
    <div className="skeleton-row">
      <div className="skeleton skeleton-text"></div>
      <div className="skeleton skeleton-text"></div>

      <div className="skeleton-product">
        <div className="skeleton skeleton-image"></div>

        <div>
          <div className="skeleton skeleton-text"></div>
          <div className="skeleton skeleton-small"></div>
        </div>
      </div>

      <div className="skeleton skeleton-text"></div>
    </div>
  );
}
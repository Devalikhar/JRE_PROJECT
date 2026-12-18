
import "./Skeletons.css";

// Base Skeleton
export function Skeleton({ width = "100%", height = "20px", radius = "6px" }) {
  return (
    <div
      className="jre-skeleton"
      style={{
        width,
        height,
        borderRadius: radius,
      }}
    />
  );
}

// Product Card Skeleton
export function ProductCardSkeleton() {
  return (
    <div className="skeleton-card">
      <Skeleton height="180px" />
      <div className="skeleton-content">
        <Skeleton width="85%" height="16px" />
        <Skeleton width="60%" height="13px" />
        <Skeleton width="40%" height="20px" />
        <Skeleton height="38px" />
      </div>
    </div>
  );
}

// Product Listing Skeleton
export function ProductsSkeleton({ count = 8 }) {
  return (
    <div className="jre-products-grid">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

// Product Details Skeleton
export function ProductDetailsSkeleton() {
  return (
    <div className="details-skeleton">
      <div>
        <Skeleton height="350px" />
        <Skeleton height="60px" />
      </div>

      <div className="details-content">
        <Skeleton height="25px" width="85%" />
        <Skeleton height="18px" width="60%" />
        <Skeleton height="30px" width="40%" />
        <Skeleton height="15px" />
        <Skeleton height="15px" />
        <Skeleton height="45px" />
        <Skeleton height="45px" />
      </div>
    </div>
  );
}

// Orders Skeleton
export function OrdersSkeleton({ count = 4 }) {
  return (
    <div className="orders-skeleton">
      {Array.from({ length: count }).map((_, i) => (
        <div className="order-skeleton-card" key={i}>
          <Skeleton width="35%" height="18px" />
          <Skeleton width="60%" height="14px" />
          <Skeleton width="45%" height="14px" />
          <Skeleton height="50px" />
        </div>
      ))}
    </div>
  );
}

// Table Skeleton
export function TableSkeleton({ rows = 6, columns = 5 }) {
  return (
    <div className="table-skeleton">
      <div className="table-skeleton-row"
            style={{
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`
    }}>
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} height="22px" />
        ))}
      </div>

      {Array.from({ length: rows }).map((_, i) => (
        <div className="table-skeleton-row" key={i}
         style={{
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`
       }}>
          {Array.from({ length: columns }).map((_, j) => (
            <Skeleton key={j} height="18px" />
          ))}
        </div>
      ))}
    </div>
  );
}

// Admin Dashboard Skeleton
export function DashboardSkeleton() {
  return (
    <div className="dashboard-skeleton">
      <div className="dashboard-stats">
        {Array.from({ length: 4 }).map((_, i) => (
          <div className="dashboard-stat-card" key={i}>
            <Skeleton width="60%" height="15px" />
            <Skeleton width="45%" height="28px" />
          </div>
        ))}
      </div>

      <Skeleton height="280px" />
      <Skeleton height="220px" />
    </div>
  );
}

// Profile Skeleton
export function ProfileSkeleton() {
  return (
    <div className="profile-skeleton">
      <Skeleton width="100px" height="100px" radius="50%" />
      <Skeleton width="45%" height="22px" />
      <Skeleton width="70%" height="16px" />
      <Skeleton height="45px" />
      <Skeleton height="45px" />
      <Skeleton height="45px" />
    </div>
  );
}

// Home Page Skeleton
export function HomeSkeleton() {
  return (
    <div className="home-skeleton">
      <Skeleton height="280px" />
      <Skeleton width="30%" height="24px" />

      <div className="home-category-skeleton">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} height="130px" />
        ))}
      </div>

      <Skeleton width="30%" height="24px" />
      <ProductsSkeleton count={8} />
    </div>
  );
}

export default function Skeleton({ rows = 4, type = "card" }) {
  return (
    <div className={`skeleton skeleton-${type}`}>
      {Array.from({ length: rows }).map((_, index) => (
        <span key={index} className="skeleton-line" />
      ))}
    </div>
  );
}

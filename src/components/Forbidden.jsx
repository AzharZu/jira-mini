import { Link, useLocation } from "react-router-dom";

export default function Forbidden({
  compact = false,
  title = "403",
  heading = "Доступ запрещён",
  description = "У вашей роли нет прав для этой области.",
  actionLabel = "Вернуться к проектам",
  actionTo = "/projects"
}) {
  const location = useLocation();
  const sourcePath = location.state?.from;

  const content = (
    <>
      <span className="eyebrow">{title}</span>
      <h1>{heading}</h1>
      <p>{sourcePath && !compact ? `${description} Запрошенный путь: ${sourcePath}` : description}</p>
      {actionTo ? (
        <Link className="button button-primary" to={actionTo}>
          {actionLabel}
        </Link>
      ) : null}
    </>
  );

  if (compact) {
    return <div className="forbidden-card forbidden-card-compact">{content}</div>;
  }

  return <section className="forbidden-card">{content}</section>;
}

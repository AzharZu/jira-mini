import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="not-found">
      <span className="eyebrow">404</span>
      <h1>Страница не найдена</h1>
      <p>Проверьте адрес маршрута или вернитесь на главную страницу приложения.</p>
      <Link className="button button-primary" to="/">
        На главную
      </Link>
    </section>
  );
}

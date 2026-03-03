import { Link } from "react-router-dom";
import { useTheme } from "../app/providers";

const demoUsers = [
  { role: "Admin", email: "admin@minijira.dev", password: "admin123" },
  { role: "Manager", email: "manager@minijira.dev", password: "manager123" },
  { role: "Developer", email: "developer@minijira.dev", password: "developer123" }
];

export default function Landing() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="marketing-page">
      <section className="marketing-hero">
        <div className="marketing-hero__top">
          <span className="eyebrow">Mini Jira Clone</span>
          <button className="button button-secondary" type="button" onClick={toggleTheme}>
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </div>

        <div className="marketing-grid marketing-grid-hero">
          <div className="marketing-copy">
            <h1>Управляйте задачами быстро и удобно.</h1>
            <p>
              Один workspace для вашей команды
            </p>

            <div className="hero-actions">
              <Link className="button button-primary" to="/login">
                Login
              </Link>
              <Link className="button button-secondary" to="/register">
                Register
              </Link>
            </div>

            <div className="marketing-highlights">
              <span className="badge">Shared pages</span>
              <span className="badge badge-muted">Azhar Zulkharnay</span>
            </div>
          </div>

          <article className="info-card">
            <div className="panel-header-inline">
              <div>
                <h2>Тестовые аккаунты</h2>
                <p className="section-copy">Используйте их для проверки прав и ограничений.</p>
              </div>
            </div>
            <div className="demo-users">
              {demoUsers.map((account) => (
                <div key={account.role} className="demo-users__item">
                  <strong>{account.role}</strong>
                  <span>{account.email}</span>
                  <small>{account.password}</small>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}

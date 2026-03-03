import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme, useToast } from "../app/providers";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const handleLogout = () => {
    logout();
    toast.info("Сессия завершена");
    navigate("/login");
  };

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  return (
    <header className="navbar">
      <div className="navbar__inner app-container">
        <div className="navbar__brand">
          <button className="brand-link" type="button" onClick={() => navigate("/dashboard")}>
            <span className="brand-mark">MJ</span>
            <span className="brand-copy">
              <strong>Mini Jira</strong>
              <small>Product workspace</small>
            </span>
          </button>
        </div>

        <nav className="navbar__links" aria-label="Primary">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/projects">Projects</NavLink>
        </nav>

        <div className="navbar__actions">
          <button className="button button-secondary" type="button" onClick={toggleTheme}>
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>

          <div ref={menuRef} className="user-menu">
            <button
              className={`user-menu__trigger${isMenuOpen ? " user-menu__trigger-open" : ""}`}
              type="button"
              onClick={() => setIsMenuOpen((previousValue) => !previousValue)}
            >
              <span className="user-avatar">{user?.name?.slice(0, 1) || "U"}</span>
              <span className="user-menu__meta">
                <strong>{user?.name}</strong>
                <small>{user?.role}</small>
              </span>
            </button>

            {isMenuOpen ? (
              <div className="user-menu__panel">
                <div className="user-menu__summary">
                  <strong>{user?.name}</strong>
                  <span>{user?.email}</span>
                  <small>{user?.role}</small>
                </div>
                <button className="button button-ghost" type="button" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}

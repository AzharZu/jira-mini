import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme, useToast } from "../app/providers";
import { useAuth } from "../hooks/useAuth";

export default function Register() {
  const navigate = useNavigate();
  const toast = useToast();
  const { register, user, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate, user]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previousForm) => ({
      ...previousForm,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const result = await register({
      ...form,
      role: "Developer"
    });

    if (!result.success) {
      setError(result.message);
      return;
    }

    toast.success("Аккаунт создан");
    navigate("/dashboard", { replace: true });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__top">
          <div>
            <h1>Register</h1>
            <p>Новые аккаунты создаются с ролью Developer. Admin сможет изменить её позже.</p>
          </div>
          <button className="button button-secondary" type="button" onClick={toggleTheme}>
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Name</span>
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>

          <label className="field">
            <span>Email</span>
            <input type="email" name="email" value={form.email} onChange={handleChange} required />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button className="button button-primary" type="submit" disabled={loading}>
            {loading ? "Создание..." : "Создать аккаунт"}
          </button>
        </form>

        <p className="auth-card__footer">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
        <p className="auth-card__footer auth-card__footer-secondary">
          <Link to="/">Вернуться на landing</Link>
        </p>
      </div>
    </div>
  );
}

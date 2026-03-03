import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Mini Jira crashed:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-fallback">
          <h1>Что-то пошло не так</h1>
          <p>{this.state.error?.message || "Неизвестная ошибка интерфейса"}</p>
          <a className="button button-primary" href="/">
            Вернуться на главную
          </a>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

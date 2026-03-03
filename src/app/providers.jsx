import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { AuthProvider } from "../contexts/AuthContext";
import { ProjectProvider } from "../contexts/ProjectContext";

const ThemeContext = createContext(null);
const ToastContext = createContext(null);

const THEME_STORAGE_KEY = "theme";
const LEGACY_THEME_STORAGE_KEY = "mini-jira-theme";
const FALLBACK_THEME = "dark";

function normalizeTheme(theme) {
  return theme === "light" || theme === "dark" ? theme : FALLBACK_THEME;
}

function readThemeFromStorage() {
  if (typeof window === "undefined") {
    return FALLBACK_THEME;
  }

  const rawTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

  if (rawTheme) {
    return normalizeTheme(rawTheme);
  }

  const legacyTheme = window.localStorage.getItem(LEGACY_THEME_STORAGE_KEY);

  if (!legacyTheme) {
    return FALLBACK_THEME;
  }

  try {
    return normalizeTheme(JSON.parse(legacyTheme));
  } catch {
    return normalizeTheme(legacyTheme);
  }
}

function applyTheme(theme) {
  if (typeof document === "undefined") {
    return;
  }

  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const initialTheme = readThemeFromStorage();
    applyTheme(initialTheme);
    return initialTheme;
  });

  useEffect(() => {
    applyTheme(theme);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    window.localStorage.removeItem(LEGACY_THEME_STORAGE_KEY);
  }, [theme]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key && event.key !== THEME_STORAGE_KEY) {
        return;
      }

      setTheme(readThemeFromStorage());
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((previousTheme) => (previousTheme === "dark" ? "light" : "dark"));
  }, []);

  const setAppTheme = useCallback((nextTheme) => {
    setTheme(normalizeTheme(nextTheme));
  }, []);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      setTheme: setAppTheme
    }),
    [setAppTheme, theme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timeoutsRef = useRef(new Map());

  const dismissToast = useCallback((toastId) => {
    const timeoutId = timeoutsRef.current.get(toastId);

    if (timeoutId) {
      window.clearTimeout(timeoutId);
      timeoutsRef.current.delete(toastId);
    }

    setToasts((previousToasts) => previousToasts.filter((toast) => toast.id !== toastId));
  }, []);

  const pushToast = useCallback(
    ({ title = "", message, tone = "info", duration = 3200 }) => {
      const id = crypto.randomUUID();

      setToasts((previousToasts) => [
        ...previousToasts,
        {
          id,
          title,
          message,
          tone
        }
      ]);

      const timeoutId = window.setTimeout(() => {
        dismissToast(id);
      }, duration);

      timeoutsRef.current.set(id, timeoutId);
    },
    [dismissToast]
  );

  useEffect(
    () => () => {
      timeoutsRef.current.forEach((timeoutId) => {
        window.clearTimeout(timeoutId);
      });
      timeoutsRef.current.clear();
    },
    []
  );

  const value = useMemo(
    () => ({
      pushToast,
      success(message, title = "Готово") {
        pushToast({ title, message, tone: "success" });
      },
      error(message, title = "Ошибка") {
        pushToast({ title, message, tone: "danger" });
      },
      info(message, title = "Сообщение") {
        pushToast({ title, message, tone: "info" });
      }
    }),
    [pushToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <article key={toast.id} className={`toast toast-${toast.tone}`}>
            <div className="toast__body">
              {toast.title ? <strong>{toast.title}</strong> : null}
              <span>{toast.message}</span>
            </div>
            <button
              className="toast__close"
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
            >
              x
            </button>
          </article>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function AppProviders({ children }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <ProjectProvider>{children}</ProjectProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside AppProviders");
  }

  return context;
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside AppProviders");
  }

  return context;
}

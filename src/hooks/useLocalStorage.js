import { useCallback, useEffect, useState } from "react";

export function useLocalStorage(key, initialValue) {
  const readValue = useCallback(() => {
    if (typeof window === "undefined") {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Cannot read localStorage key "${key}":`, error);
      return initialValue;
    }
  }, [initialValue, key]);

  const [storedValue, setStoredValue] = useState(readValue);

  const setValue = useCallback(
    (value) => {
      setStoredValue((previousValue) => {
        const nextValue = value instanceof Function ? value(previousValue) : value;

        try {
          window.localStorage.setItem(key, JSON.stringify(nextValue));
          window.dispatchEvent(new Event("local-storage"));
        } catch (error) {
          console.error(`Cannot write localStorage key "${key}":`, error);
        }

        return nextValue;
      });
    },
    [key]
  );

  useEffect(() => {
    const syncValue = (event) => {
      if (event.type === "storage" && event.key && event.key !== key) {
        return;
      }

      setStoredValue(readValue());
    };

    window.addEventListener("storage", syncValue);
    window.addEventListener("local-storage", syncValue);

    return () => {
      window.removeEventListener("storage", syncValue);
      window.removeEventListener("local-storage", syncValue);
    };
  }, [key, readValue]);

  return [storedValue, setValue];
}

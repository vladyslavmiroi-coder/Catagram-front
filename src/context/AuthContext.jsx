import { createContext, useContext, useEffect, useState } from "react";
import { me } from "../api/authApi";
import { uk } from "../locales/uk";
import { en } from "../locales/en";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const locales = { uk, en };

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const userData = await me();
      setUser(userData);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  const t = (path) => {
    const browserLang = navigator.language.startsWith("uk") ? "uk" : "en";
    const currentLang = user?.languageCode || browserLang;

    const lang = currentLang === "uk" ? "uk" : "en";

    const dict = locales[lang];

    const value = path.split(".").reduce((obj, key) => obj?.[key], dict);

    return (
      value ||
      path.split(".").reduce((obj, key) => obj?.[key], locales["uk"]) ||
      path
    );
  };
  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        loadUser,
        isAuthenticated: !!user,
        t,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

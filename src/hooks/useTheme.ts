import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

/**
 * Le site s'ouvre en mode sombre. Seul un choix fait avec le bouton de thème est mémorisé,
 * sous cette clé (le script en tête de index.html la lit avant le premier affichage).
 */
const STORAGE_KEY = "theme-choice";
// Ancienne clé, écrite automatiquement à chaque visite : elle ne reflète pas un vrai choix.
const LEGACY_KEY = "theme";

const getInitialTheme = (): Theme => {
  if (typeof window === "undefined") return "dark";
  try {
    return localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
};

export const useTheme = () => {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_KEY);
    } catch {
      /* stockage indisponible (navigation privée stricte) : rien à nettoyer */
    }
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* le choix vaut pour cette visite seulement */
    }
  }, []);

  const toggleTheme = useCallback(
    () => setTheme(theme === "dark" ? "light" : "dark"),
    [setTheme, theme]
  );

  return { theme, setTheme, toggleTheme };
};

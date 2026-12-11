"use client";

import { useCallback, useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export type AdminTheme = "dark" | "light";

export const ADMIN_THEME_KEY = "devsmartx_admin_theme";

/**
 * Light/dark preference for the admin console.
 *
 * The attribute lives on <html> so the sheet in admin-theme.css can reach the
 * body and every fixed overlay. An inline script in the admin layout applies
 * the stored value before first paint; this hook only keeps React in step.
 */
export function useAdminTheme() {
  const [theme, setTheme] = useState<AdminTheme>("dark");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-admin-theme");
    setTheme(current === "light" ? "light" : "dark");
  }, []);

  const apply = useCallback((next: AdminTheme) => {
    setTheme(next);
    document.documentElement.setAttribute("data-admin-theme", next);
    try {
      localStorage.setItem(ADMIN_THEME_KEY, next);
    } catch {
      // Private browsing can refuse storage; the theme still applies for now.
    }
  }, []);

  const toggle = useCallback(
    () => apply(theme === "dark" ? "light" : "dark"),
    [apply, theme]
  );

  return { theme, toggle };
}

export default function ThemeToggle({
  theme,
  toggle,
}: {
  theme: AdminTheme;
  toggle: () => void;
}) {
  const nextLabel = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={nextLabel}
      title={nextLabel}
      aria-pressed={theme === "light"}
      className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 hover:border-brand-cyan/30 transition-all flex items-center justify-center cursor-pointer"
    >
      {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}

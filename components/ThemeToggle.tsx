"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

const THEME_KEY = "neurix-ai-theme";

/**
 * The actual theme is applied instantly by the inline script in
 * layout.tsx (so there's no flash on load). This component just reflects
 * and toggles that state — it reads the class already on <html> after
 * mount rather than tracking its own source of truth, so the two can
 * never disagree.
 */
export function ThemeToggle() {
  const [isDark, setIsDark] = useState<boolean | null>(null);

  useEffect(() => {
    // Reads the class the inline script in layout.tsx already applied
    // before hydration — this reflects existing DOM state rather than
    // deriving new state, and has to run post-mount since the server
    // can't know the visitor's stored preference.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      // Non-fatal: the toggle still works for the rest of the session.
    }
    setIsDark(next);
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? <Sun size={17} /> : <Moon size={17} />}
    </Button>
  );
}

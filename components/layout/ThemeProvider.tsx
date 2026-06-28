"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Theme = "system" | "dark" | "light";

interface OrgBranding {
  name: string;
  logoUrl?: string | null;
  primaryColor?: string | null;
  domain?: string | null;
  homepageUrl?: string | null;
}

interface ThemeContextValue {
  theme: Theme;
  toggle: () => void;
  org: OrgBranding | null;
}

export const ThemeContext = createContext<ThemeContextValue>({
  theme: "system",
  toggle: () => {},
  org: null,
});

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({
  children,
  initialTheme,
  org,
}: {
  children: React.ReactNode;
  initialTheme: Theme;
  org: OrgBranding | null;
}) {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("theme-blackgold", "light");
    if (theme === "dark") {
      root.classList.add("theme-blackgold");
    } else if (theme === "light") {
      root.classList.add("light");
    }
    document.cookie = `theme=${theme};path=/;max-age=${60 * 60 * 24 * 365};SameSite=Lax`;
  }, [theme]);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.cookie = `theme=${next};path=/;max-age=${60 * 60 * 24 * 365};SameSite=Lax`;
  }

  return (
    <ThemeContext.Provider value={{ theme, toggle, org }}>
      {children}
    </ThemeContext.Provider>
  );
}

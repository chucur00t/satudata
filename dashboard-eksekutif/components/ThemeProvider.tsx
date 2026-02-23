"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

type Theme = "light" | "dark" | "system";

interface ThemeContextValue {
    theme: Theme;
    resolvedTheme: "light" | "dark";
    setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
    theme: "system",
    resolvedTheme: "light",
    setTheme: () => { },
});

export function useTheme() {
    return useContext(ThemeContext);
}

function getSystemTheme(): "light" | "dark" {
    if (typeof window === "undefined") return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [mounted, setMounted] = useState(false);
    const [theme, setThemeState] = useState<Theme>("system");
    const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");

    useEffect(() => {
        const saved = (localStorage.getItem("dashboard-theme") as Theme) || "system";
        const isDark = document.documentElement.classList.contains("dark");
        setThemeState(saved);
        setResolvedTheme(isDark ? "dark" : "light");
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!mounted) return;
        const resolved = theme === "system" ? getSystemTheme() : theme;
        setResolvedTheme(resolved);
        document.documentElement.classList.toggle("dark", resolved === "dark");

        const media = window.matchMedia("(prefers-color-scheme: dark)");
        function handleChange() {
            if (theme === "system") {
                const sys = getSystemTheme();
                setResolvedTheme(sys);
                document.documentElement.classList.toggle("dark", sys === "dark");
            }
        }
        media.addEventListener("change", handleChange);
        return () => media.removeEventListener("change", handleChange);
    }, [theme, mounted]);

    const setTheme = useCallback((t: Theme) => {
        setThemeState(t);
        localStorage.setItem("dashboard-theme", t);
    }, []);

    return (
        <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

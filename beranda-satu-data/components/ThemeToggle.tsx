"use client";

import { useTheme } from "./ThemeProvider";
import { Sun, Moon, Monitor } from "lucide-react";

export default function ThemeToggle() {
    const { theme, setTheme } = useTheme();

    const options = [
        { value: "light" as const, icon: Sun, label: "Terang" },
        { value: "dark" as const, icon: Moon, label: "Gelap" },
        { value: "system" as const, icon: Monitor, label: "Sistem" },
    ];

    return (
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-full p-0.5 gap-0.5">
            {options.map((opt) => (
                <button
                    key={opt.value}
                    onClick={() => setTheme(opt.value)}
                    title={opt.label}
                    className={`p-1.5 rounded-full transition-all duration-200 ${theme === opt.value
                            ? "bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400"
                            : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                        }`}
                >
                    <opt.icon className="w-3.5 h-3.5" />
                </button>
            ))}
        </div>
    );
}

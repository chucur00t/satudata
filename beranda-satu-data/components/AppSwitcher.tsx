"use client";

import { useState, useRef, useEffect } from "react";
import {
    LayoutGrid,
    Globe,
    BarChart3,
    ShieldCheck,
    Database,
} from "lucide-react";

const ecosystemApps = [
    {
        name: "Portal Spasial",
        subtitle: "Geoportal",
        icon: Globe,
        href: "https://satupeta.kalbarprov.go.id/",
        color: "text-emerald-600 dark:text-emerald-400",
        bg: "bg-emerald-50 dark:bg-emerald-950",
    },
    {
        name: "Dashboard Eksekutif",
        subtitle: "Analytics",
        icon: BarChart3,
        href: "https://dashboard.satudata.kalbarprov.go.id",
        color: "text-blue-600 dark:text-blue-400",
        bg: "bg-blue-50 dark:bg-blue-950",
    },
    {
        name: "E-Walidata",
        subtitle: "Data Steward",
        icon: ShieldCheck,
        href: "https://walidata.kalbarprov.go.id",
        color: "text-amber-600 dark:text-amber-400",
        bg: "bg-amber-50 dark:bg-amber-950",
    },
    {
        name: "Admin CKAN",
        subtitle: "Data Management",
        icon: Database,
        href: "https://data.kalbarprov.go.id",
        color: "text-violet-600 dark:text-violet-400",
        bg: "bg-violet-50 dark:bg-violet-950",
    },
];

export default function AppSwitcher() {
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        }

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
            document.addEventListener("keydown", handleKeyDown);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                aria-label="App Switcher"
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150"
            >
                <LayoutGrid className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>

            <div
                className={`absolute right-0 top-full mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200/60 dark:border-slate-800 p-4 z-50 origin-top-right transition-all duration-200 ease-out ${isOpen
                    ? "opacity-100 scale-100 translate-y-0"
                    : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                    }`}
                role="menu"
            >
                <p className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 px-1">
                    Ekosistem Satu Data
                </p>
                <div className="grid grid-cols-2 gap-2">
                    {ecosystemApps.map((app) => (
                        <a
                            key={app.name}
                            href={app.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            role="menuitem"
                            className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-150 text-center group"
                        >
                            <div
                                className={`w-10 h-10 ${app.bg} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-150`}
                            >
                                <app.icon className={`w-5 h-5 ${app.color}`} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-200 leading-tight">
                                    {app.name}
                                </p>
                                <p className="text-xs text-slate-400 dark:text-slate-500">{app.subtitle}</p>
                            </div>
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
}

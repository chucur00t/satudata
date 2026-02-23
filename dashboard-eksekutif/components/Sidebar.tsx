"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "./ThemeProvider";
import {
    LayoutDashboard,
    Database,
    Building2,
    TrendingUp,
    Bot,
    FileText,
    ExternalLink,
    PanelLeftClose,
    PanelLeft,
    Sun,
    Moon,
    Monitor,
    LogOut,
} from "lucide-react";
import { useState } from "react";

const navItems = [
    { label: "Overview", href: "/", icon: LayoutDashboard },
    { label: "Dataset", href: "/dataset", icon: Database },
    { label: "Organisasi", href: "/organisasi", icon: Building2 },
    { label: "Tren", href: "/tren", icon: TrendingUp },
    { label: "AI Asisten", href: "/ai", icon: Bot },
    { label: "Laporan", href: "/laporan", icon: FileText },
];

const themeOptions = [
    { value: "light" as const, icon: Sun, label: "Terang" },
    { value: "dark" as const, icon: Moon, label: "Gelap" },
    { value: "system" as const, icon: Monitor, label: "Sistem" },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { theme, setTheme } = useTheme();
    const [collapsed, setCollapsed] = useState(false);

    return (
        <>
            {/* Mobile overlay */}
            <div
                className={`fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity ${collapsed ? "opacity-0 pointer-events-none" : "opacity-100"}`}
                onClick={() => setCollapsed(true)}
            />

            <aside
                className={`fixed top-0 left-0 h-screen z-50 flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200/60 dark:border-slate-800 transition-all duration-300 ${collapsed ? "w-[68px]" : "w-64"
                    } max-lg:${collapsed ? "-translate-x-full" : "translate-x-0"}`}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200/60 dark:border-slate-800 shrink-0">
                    {!collapsed && (
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shrink-0">
                                <LayoutDashboard className="w-4 h-4 text-white" />
                            </div>
                            <div className="min-w-0">
                                <h1 className="text-sm font-bold text-slate-800 dark:text-white truncate">
                                    Dashboard
                                </h1>
                                <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                                    Satu Data Kalbar
                                </p>
                            </div>
                        </div>
                    )}
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors shrink-0"
                        title={collapsed ? "Expand" : "Collapse"}
                    >
                        {collapsed ? (
                            <PanelLeft className="w-4 h-4" />
                        ) : (
                            <PanelLeftClose className="w-4 h-4" />
                        )}
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                    {navItems.map((item) => {
                        const isActive =
                            item.href === "/"
                                ? pathname === "/"
                                : pathname.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                title={collapsed ? item.label : undefined}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${isActive
                                        ? "bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400"
                                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200"
                                    }`}
                            >
                                <item.icon
                                    className={`w-[18px] h-[18px] shrink-0 ${isActive
                                            ? "text-blue-600 dark:text-blue-400"
                                            : ""
                                        }`}
                                />
                                {!collapsed && <span>{item.label}</span>}
                            </Link>
                        );
                    })}
                </nav>

                {/* Bottom section */}
                <div className="px-3 py-3 border-t border-slate-200/60 dark:border-slate-800 space-y-2 shrink-0">
                    {/* Theme toggle */}
                    {!collapsed && (
                        <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 gap-0.5">
                            {themeOptions.map((opt) => (
                                <button
                                    key={opt.value}
                                    onClick={() => setTheme(opt.value)}
                                    title={opt.label}
                                    className={`flex-1 flex items-center justify-center p-1.5 rounded-md transition-all duration-200 ${theme === opt.value
                                            ? "bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400"
                                            : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                                        }`}
                                >
                                    <opt.icon className="w-3.5 h-3.5" />
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Portal link */}
                    <a
                        href={process.env.NEXT_PUBLIC_PORTAL_URL || "https://satudata.kalbarprov.go.id"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-500 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                        title="Buka Portal Satu Data"
                    >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        {!collapsed && <span>Portal Satu Data</span>}
                    </a>

                    {/* Logout */}
                    <button
                        onClick={() => {
                            // Will use signOut from next-auth
                            window.location.href = "/api/auth/signout";
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-500 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                        title="Keluar"
                    >
                        <LogOut className="w-3.5 h-3.5 shrink-0" />
                        {!collapsed && <span>Keluar</span>}
                    </button>
                </div>
            </aside>

            {/* Mobile toggle */}
            <button
                onClick={() => setCollapsed(false)}
                className="fixed top-4 left-4 z-30 p-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-xl shadow-sm lg:hidden"
            >
                <PanelLeft className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
        </>
    );
}

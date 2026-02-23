"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import AppSwitcher from "./AppSwitcher";
import ThemeToggle from "./ThemeToggle";

const navLinks = [
    { label: "Beranda", href: "/" },
    { label: "Dataset", href: "/search" },
    { label: "Organisasi", href: "/organisasi" },
    { label: "Topik", href: "/grup" },
    { label: "Statistik", href: "/statistik" },
    { label: "Tentang", href: "/tentang" },
];

export default function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const pathname = usePathname();

    function isActive(href: string) {
        if (href === "/") return pathname === "/";
        return pathname.startsWith(href);
    }

    return (
        <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg shadow-sm sticky top-0 z-40 border-b border-slate-100/50 dark:border-slate-800/50">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2.5 shrink-0">
                        <Image
                            src="/icon.png"
                            alt="Satu Data Kalbar"
                            width={32}
                            height={32}
                            className="rounded-lg"
                        />
                        <span className="font-semibold text-slate-800 dark:text-white text-lg hidden sm:block">
                            Satu Data Kalbar
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-0.5">
                        {navLinks.map((link) => (
                            <Link
                                key={link.label}
                                href={link.href}
                                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-150 ${isActive(link.href)
                                        ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950"
                                        : "text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Right side */}
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <AppSwitcher />
                        <button
                            onClick={() => setMobileOpen(!mobileOpen)}
                            className="md:hidden p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150"
                            aria-label="Toggle menu"
                        >
                            {mobileOpen ? (
                                <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                            ) : (
                                <Menu className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile Nav */}
                {mobileOpen && (
                    <div className="md:hidden border-t border-slate-100 dark:border-slate-800 py-3 animate-fade-in">
                        {navLinks.map((link) => (
                            <Link
                                key={link.label}
                                href={link.href}
                                onClick={() => setMobileOpen(false)}
                                className={`block px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${isActive(link.href)
                                        ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950"
                                        : "text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </nav>
    );
}

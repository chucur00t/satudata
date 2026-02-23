import Link from "next/link";
import Image from "next/image";
import { Mail, ExternalLink, Database, Building2, Layers, BarChart3 } from "lucide-react";

const portalLinks = [
    { label: "Dataset", href: "/search", icon: Database },
    { label: "Organisasi", href: "/organisasi", icon: Building2 },
    { label: "Topik", href: "/grup", icon: Layers },
    { label: "Statistik", href: "/statistik", icon: BarChart3 },
];

const resourceLinks = [
    { label: "Tentang Portal", href: "/tentang" },
    { label: "Dokumentasi API", href: "/api-docs" },
    { label: "CKAN Data Source", href: "https://data.kalbarprov.go.id", external: true },
    { label: "Perpres No. 39/2019", href: "https://peraturan.bpk.go.id/Details/109360/perpres-no-39-tahun-2019", external: true },
];

export default function Footer() {
    return (
        <footer className="bg-slate-900 text-slate-400">
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 md:py-16">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
                    {/* Brand */}
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-2.5 mb-4">
                            <Image
                                src="/icon.png"
                                alt="Satu Data Kalbar"
                                width={32}
                                height={32}
                                className="rounded-lg"
                            />
                            <span className="font-semibold text-white text-lg">
                                Satu Data Kalbar
                            </span>
                        </div>
                        <p className="text-sm leading-relaxed max-w-sm">
                            Portal data terbuka Provinsi Kalimantan Barat untuk
                            meningkatkan transparansi, akuntabilitas, dan inovasi
                            melalui akses data publik yang mudah dan terpadu.
                        </p>
                        <div className="flex items-center gap-2 mt-4">
                            <a
                                href="mailto:diskominfo@kalbarprov.go.id"
                                className="inline-flex items-center gap-1.5 text-sm hover:text-blue-400 transition-colors"
                            >
                                <Mail className="w-3.5 h-3.5" />
                                diskominfo@kalbarprov.go.id
                            </a>
                        </div>
                    </div>

                    {/* Portal */}
                    <div>
                        <h3 className="font-semibold text-white text-sm mb-4">
                            Portal
                        </h3>
                        <ul className="space-y-2.5">
                            {portalLinks.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        className="flex items-center gap-2 text-sm hover:text-blue-400 transition-colors"
                                    >
                                        <link.icon className="w-3.5 h-3.5" />
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Resources */}
                    <div>
                        <h3 className="font-semibold text-white text-sm mb-4">
                            Sumber Daya
                        </h3>
                        <ul className="space-y-2.5">
                            {resourceLinks.map((link) => (
                                <li key={link.label}>
                                    {link.external ? (
                                        <a
                                            href={link.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-1.5 text-sm hover:text-blue-400 transition-colors"
                                        >
                                            <ExternalLink className="w-3.5 h-3.5" />
                                            {link.label}
                                        </a>
                                    ) : (
                                        <Link
                                            href={link.href}
                                            className="text-sm hover:text-blue-400 transition-colors"
                                        >
                                            {link.label}
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Copyright */}
            <div className="border-t border-slate-800">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 py-5">
                    <p className="text-xs text-slate-500 text-center">
                        © {new Date().getFullYear()} Satu Data Kalbar — Dinas
                        Komunikasi dan Informatika Provinsi Kalimantan Barat.
                        Data bersumber dari CKAN Open Data Platform.
                    </p>
                </div>
            </div>
        </footer>
    );
}

import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
});

export const viewport: Viewport = {
    themeColor: "#2563eb",
    width: "device-width",
    initialScale: 1,
};

export const metadata: Metadata = {
    metadataBase: new URL("https://satudata.kalbarprov.go.id"),
    title: {
        default: "Satu Data Kalbar",
        template: "%s — Satu Data Kalbar",
    },
    description:
        "Portal data terbuka Kalimantan Barat — temukan dan akses data dari seluruh instansi pemerintah Provinsi Kalimantan Barat dalam satu platform terpadu.",
    keywords: [
        "data terbuka",
        "open data",
        "kalimantan barat",
        "kalbar",
        "satu data",
        "pemerintah",
        "OPD",
    ],
    authors: [{ name: "Diskominfo Kalbar" }],
    openGraph: {
        type: "website",
        locale: "id_ID",
        siteName: "Satu Data Kalbar",
        title: "Satu Data Kalbar",
        description:
            "Portal data terbuka Provinsi Kalimantan Barat. Akses data publik dari seluruh OPD.",
        images: [{ url: "/icon.png", width: 512, height: 512 }],
    },
    twitter: {
        card: "summary",
        title: "Satu Data Kalbar",
        description: "Portal data terbuka Provinsi Kalimantan Barat.",
        images: ["/icon.png"],
    },
    icons: {
        icon: "/favicon.ico",
        apple: "/icon.png",
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="id" className={inter.variable} suppressHydrationWarning>
            <head>
                <script
                    dangerouslySetInnerHTML={{
                        __html: `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches);if(d)document.documentElement.classList.add('dark')}catch(e){}})()`,
                    }}
                />
            </head>
            <body className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 antialiased font-sans transition-colors duration-300">
                <ThemeProvider>
                    <a
                        href="#main-content"
                        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg"
                    >
                        Langsung ke konten
                    </a>
                    <Navbar />
                    <main id="main-content" className="min-h-screen">
                        {children}
                    </main>
                    <Footer />
                </ThemeProvider>
            </body>
        </html>
    );
}

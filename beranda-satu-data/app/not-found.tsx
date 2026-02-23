import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
    return (
        <div className="min-h-[60vh] flex items-center justify-center px-6">
            <div className="max-w-md text-center">
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <FileQuestion className="w-10 h-10 text-slate-400 dark:text-slate-500" />
                </div>
                <h1 className="text-4xl font-bold text-slate-800 dark:text-white mb-2">404</h1>
                <h2 className="text-lg font-medium text-slate-600 dark:text-slate-300 mb-4">
                    Halaman Tidak Ditemukan
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
                    Halaman yang Anda cari tidak ada atau telah dipindahkan.
                    <br />
                    Silakan kembali ke beranda atau gunakan pencarian.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link
                        href="/"
                        className="px-6 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-full hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        Kembali ke Beranda
                    </Link>
                    <Link
                        href="/search"
                        className="px-6 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium rounded-full hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                    >
                        Cari Dataset
                    </Link>
                </div>
            </div>
        </div>
    );
}

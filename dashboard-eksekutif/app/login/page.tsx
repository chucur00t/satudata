"use client";

import { useState } from "react";
import { LayoutDashboard, AlertCircle, Loader2 } from "lucide-react";

export default function LoginPage() {
    const [nip, setNip] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const { signIn } = await import("next-auth/react");
            const result = await signIn("credentials", {
                nip,
                password,
                redirect: false,
            });

            if (result?.error) {
                setError("NIP atau password salah. Silakan coba lagi.");
            } else {
                window.location.href = "/";
            }
        } catch {
            setError("Terjadi kesalahan. Silakan coba lagi.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/30 px-4">
            <div className="w-full max-w-sm">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-600/20">
                        <LayoutDashboard className="w-7 h-7 text-white" />
                    </div>
                    <h1 className="text-xl font-bold text-slate-800 dark:text-white">
                        Dashboard Eksekutif
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Satu Data Kalimantan Barat
                    </p>
                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-6 shadow-xl shadow-slate-200/50 dark:shadow-none"
                >
                    <div className="space-y-4">
                        <div>
                            <label
                                htmlFor="nip"
                                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                            >
                                NIP / Username
                            </label>
                            <input
                                id="nip"
                                type="text"
                                value={nip}
                                onChange={(e) => setNip(e.target.value)}
                                placeholder="Masukkan NIP"
                                required
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                            >
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Masukkan password"
                                required
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all"
                            />
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 px-3 py-2 rounded-lg">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                <p className="text-xs">{error}</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Memproses...
                                </>
                            ) : (
                                "Masuk"
                            )}
                        </button>
                    </div>
                </form>

                {/* Demo credentials */}
                <div className="mt-4 p-3 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 rounded-xl">
                    <p className="text-[10px] font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1.5">
                        Demo Login
                    </p>
                    <div className="space-y-0.5">
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                            NIP: <code className="px-1 py-0.5 bg-white dark:bg-slate-800 rounded text-blue-700 dark:text-blue-300 font-mono text-[11px]">admin</code> atau <code className="px-1 py-0.5 bg-white dark:bg-slate-800 rounded text-blue-700 dark:text-blue-300 font-mono text-[11px]">pimpinan</code>
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                            Password: <code className="px-1 py-0.5 bg-white dark:bg-slate-800 rounded text-blue-700 dark:text-blue-300 font-mono text-[11px]">satudata2025</code>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

"use client";

import { useState, useRef, useEffect } from "react";
import { Bot, Send, Loader2, Sparkles, RefreshCw, AlertCircle } from "lucide-react";

interface Message {
    role: "user" | "assistant";
    content: string;
}

const SUGGESTED_QUESTIONS = [
    "Berapa total dataset yang tersedia saat ini?",
    "OPD mana yang paling aktif mempublikasikan data?",
    "Bagaimana tren publikasi dataset 3 bulan terakhir?",
    "Organisasi mana yang perlu meningkatkan kontribusi data?",
    "Apa format data yang paling banyak digunakan?",
    "Berikan ringkasan eksekutif kondisi data terbuka Kalbar",
];

export default function AIPage() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [insights, setInsights] = useState<string | null>(null);
    const [insightsLoading, setInsightsLoading] = useState(false);
    const [insightsError, setInsightsError] = useState<string | null>(null);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    async function sendMessage(text: string) {
        if (!text.trim() || loading) return;

        const userMsg: Message = { role: "user", content: text.trim() };
        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            const history = messages.map((m) => ({
                role: m.role === "user" ? "user" as const : "model" as const,
                text: m.content,
            }));

            const res = await fetch("/api/ai/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: text.trim(), history }),
            });

            const data = await res.json();

            if (!res.ok) {
                setMessages((prev) => [
                    ...prev,
                    { role: "assistant", content: `⚠️ ${data.error || "Terjadi kesalahan"}` },
                ]);
            } else {
                setMessages((prev) => [
                    ...prev,
                    { role: "assistant", content: data.response },
                ]);
            }
        } catch {
            setMessages((prev) => [
                ...prev,
                { role: "assistant", content: "⚠️ Gagal menghubungi server. Silakan coba lagi." },
            ]);
        } finally {
            setLoading(false);
        }
    }

    async function loadInsights() {
        setInsightsLoading(true);
        setInsightsError(null);
        try {
            const res = await fetch("/api/ai/analyze");
            const data = await res.json();
            if (!res.ok) {
                setInsightsError(data.error || "Gagal memuat insight");
            } else {
                setInsights(data.insights);
            }
        } catch {
            setInsightsError("Gagal menghubungi server");
        } finally {
            setInsightsLoading(false);
        }
    }

    return (
        <>
            <div className="mb-6">
                <h1 className="text-xl font-bold text-slate-800 dark:text-white">
                    AI Asisten
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    Tanya jawab dan analisis data menggunakan Gemini AI
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Chat Panel */}
                <div className="lg:col-span-2 flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 overflow-hidden" style={{ height: "calc(100vh - 180px)" }}>
                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-4">
                        {messages.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center mb-4">
                                    <Bot className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-sm font-semibold text-slate-800 dark:text-white mb-1">
                                    AI Asisten Satu Data
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mb-6">
                                    Tanyakan apa saja tentang data terbuka Kalimantan Barat. AI akan menganalisis data dari portal CKAN.
                                </p>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-md">
                                    {SUGGESTED_QUESTIONS.map((q, i) => (
                                        <button
                                            key={i}
                                            onClick={() => sendMessage(q)}
                                            className="text-left px-3 py-2 rounded-xl border border-slate-200/60 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-blue-300 dark:hover:border-blue-700 transition-all"
                                        >
                                            {q}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            messages.map((msg, i) => (
                                <div
                                    key={i}
                                    className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                                >
                                    {msg.role === "assistant" && (
                                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                                            <Bot className="w-3.5 h-3.5 text-white" />
                                        </div>
                                    )}
                                    <div
                                        className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${msg.role === "user"
                                                ? "bg-blue-600 text-white rounded-br-md"
                                                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-bl-md"
                                            }`}
                                    >
                                        <div className="whitespace-pre-wrap break-words leading-relaxed">
                                            {msg.content}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}

                        {loading && (
                            <div className="flex gap-3">
                                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shrink-0">
                                    <Bot className="w-3.5 h-3.5 text-white" />
                                </div>
                                <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-slate-100 dark:bg-slate-800">
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        Menganalisis data...
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={chatEndRef} />
                    </div>

                    {/* Input */}
                    <div className="p-4 border-t border-slate-200/60 dark:border-slate-800">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                sendMessage(input);
                            }}
                            className="flex gap-2"
                        >
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Tanyakan tentang data Kalbar..."
                                disabled={loading}
                                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:opacity-50"
                            />
                            <button
                                type="submit"
                                disabled={loading || !input.trim()}
                                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </form>
                    </div>
                </div>

                {/* Insights Panel */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-5 h-fit">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-amber-500" />
                            <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                                Auto Insights
                            </h3>
                        </div>
                        <button
                            onClick={loadInsights}
                            disabled={insightsLoading}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 disabled:opacity-50 transition-colors"
                            title="Generate insights"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${insightsLoading ? "animate-spin" : ""}`} />
                        </button>
                    </div>

                    {insightsError && (
                        <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 mb-3">
                            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                            <p className="text-xs text-red-600 dark:text-red-400">{insightsError}</p>
                        </div>
                    )}

                    {!insights && !insightsLoading && !insightsError && (
                        <div className="text-center py-8">
                            <Sparkles className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                                Klik tombol refresh untuk generate insight otomatis dari data terkini
                            </p>
                            <button
                                onClick={loadInsights}
                                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-medium hover:from-amber-600 hover:to-orange-600 transition-all shadow-sm"
                            >
                                Generate Insights
                            </button>
                        </div>
                    )}

                    {insightsLoading && (
                        <div className="text-center py-8">
                            <Loader2 className="w-6 h-6 text-amber-500 animate-spin mx-auto mb-2" />
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                AI sedang menganalisis data...
                            </p>
                        </div>
                    )}

                    {insights && (
                        <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">
                            {insights}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

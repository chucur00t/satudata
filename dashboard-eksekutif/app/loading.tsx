export default function Loading() {
    return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
                <div className="relative w-10 h-10 mx-auto mb-3">
                    <div className="absolute inset-0 rounded-full border-2 border-slate-200 dark:border-slate-700" />
                    <div className="absolute inset-0 rounded-full border-2 border-blue-600 dark:border-blue-400 border-t-transparent animate-spin" />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 animate-pulse-soft">
                    Memuat dashboard...
                </p>
            </div>
        </div>
    );
}

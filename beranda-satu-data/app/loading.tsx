export default function Loading() {
    return (
        <div className="min-h-[60vh] flex items-center justify-center">
            <div className="text-center">
                <div className="relative w-12 h-12 mx-auto mb-4">
                    <div className="absolute inset-0 rounded-full border-2 border-slate-200 dark:border-slate-700" />
                    <div className="absolute inset-0 rounded-full border-2 border-blue-600 dark:border-blue-400 border-t-transparent animate-spin" />
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 animate-pulse-soft">
                    Memuat data...
                </p>
            </div>
        </div>
    );
}

import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="relative mb-6">
        <div className="text-8xl font-black font-mono gradient-text">404</div>
        <div className="absolute inset-0 text-8xl font-black font-mono text-[#d4af37]/5 blur-xl">404</div>
      </div>
      <h1 className="text-xl font-bold text-[var(--text-primary)] mb-2">
        Page Not Found
      </h1>
      <p className="text-sm text-[var(--text-secondary)] max-w-md mb-8">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
        Try searching for an asset or navigate back to the dashboard.
      </p>
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#d4af37] text-[#0a0800] text-sm font-semibold hover:bg-[#f5d76e] transition-all shadow-lg shadow-[#d4af37]/10"
        >
          <ArrowLeft size={14} />
          Back to Dashboard
        </Link>
        <Link
          href="/analytics"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-all"
        >
          <Search size={14} />
          Search Assets
        </Link>
      </div>
    </div>
  );
}

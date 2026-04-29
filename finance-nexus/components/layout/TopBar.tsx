"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { Search, Bell, TrendingUp, TrendingDown, Sun, Moon, X, Zap, BarChart2, Newspaper, Monitor, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { ASSETS } from "@/lib/mock-data";
import { useTheme } from "next-themes";
import { useNotifications, Notification } from "@/components/providers/NotificationProvider";

const NOTIF_TYPE_ICONS: Record<Notification["type"], { icon: typeof Zap; cls: string }> = {
  signal: { icon: Zap, cls: "text-[#d4af37] bg-[#d4af37]/10" },
  price: { icon: TrendingUp, cls: "text-[var(--accent-green)] bg-[var(--accent-green)]/10" },
  news: { icon: Newspaper, cls: "text-[#c9a84c] bg-[#c9a84c]/10" },
  system: { icon: Monitor, cls: "text-[var(--text-secondary)] bg-[var(--bg-card-hover)]" },
};

export function TopBar() {
  const { theme, setTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const router = useRouter();
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const { notifications, unreadCount, markAsRead, markAllRead, dismissNotification } = useNotifications();

  // Detect OS for shortcut label
  const isMac = useMemo(() => {
    if (typeof navigator === "undefined") return false;
    return /Mac|iPod|iPhone|iPad/.test(navigator.userAgent);
  }, []);

  // Generate ticker data from ASSETS (live)
  const tickerItems = useMemo(
    () =>
      ASSETS.map((a) => ({
        symbol: a.symbol,
        price: a.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: a.type === "forex" ? 4 : 2 }),
        change: `${a.changePercent24h >= 0 ? "+" : ""}${a.changePercent24h.toFixed(2)}%`,
        up: a.changePercent24h >= 0,
      })),
    []
  );

  // ⌘K / Ctrl+K keyboard shortcut
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setShowResults(true);
      }
      if (e.key === "Escape") {
        setShowResults(false);
        setShowNotifications(false);
        searchInputRef.current?.blur();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close search on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredAssets = ASSETS.filter(
    (a) =>
      a.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.name.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 5);

  const handleSelectAsset = (symbol: string) => {
    setSearchQuery("");
    setShowResults(false);
    router.push(`/analytics?symbol=${symbol}`);
  };

  return (
    <header className="h-16 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex items-center gap-4 px-4 z-50 relative flex-shrink-0">
      {/* Search */}
      <div className="relative flex-shrink-0 w-72 hidden sm:block" ref={searchRef}>
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] z-10" />
        <input
          ref={searchInputRef}
          type="text"
          placeholder="Search assets, markets..."
          value={searchQuery}
          onFocus={() => setShowResults(true)}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setShowResults(true);
          }}
          className="w-full h-9 pl-9 pr-16 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#d4af37]/50 focus:ring-2 focus:ring-[#d4af37]/10 transition-all duration-200 relative z-10"
          aria-label="Search assets"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[var(--text-muted)] font-mono z-10">
          {isMac ? "⌘K" : "Ctrl+K"}
        </div>

        {/* Search Results Dropdown */}
        {showResults && searchQuery && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-[var(--bg-card)] border border-[var(--border)] rounded-lg shadow-xl overflow-hidden z-50 animate-slide-down origin-top">
            {filteredAssets.length > 0 ? (
              <div className="py-2">
                {filteredAssets.map((asset) => (
                  <button
                    key={asset.symbol}
                    onClick={() => handleSelectAsset(asset.symbol)}
                    className="w-full flex items-center justify-between px-4 py-2 hover:bg-[var(--bg-card-hover)] transition-colors text-left"
                  >
                    <div>
                      <div className="text-sm font-bold text-[var(--text-primary)]">
                        {asset.symbol}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] truncate max-w-[150px]">
                        {asset.name}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-mono text-[var(--text-primary)]">
                        ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div
                        className={cn(
                          "text-[10px] font-medium font-mono",
                          asset.changePercent24h >= 0 ? "text-[var(--accent-green)]" : "text-[var(--accent-red)]"
                        )}
                      >
                        {asset.changePercent24h >= 0 ? "+" : ""}
                        {asset.changePercent24h.toFixed(2)}%
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-sm text-[var(--text-muted)]">
                No assets found for &quot;{searchQuery}&quot;
              </div>
            )}
          </div>
        )}
      </div>

      {/* Ticker Tape */}
      <div className="flex-1 overflow-hidden relative">
        <div className="overflow-hidden">
          <div className="animate-ticker flex items-center gap-8 whitespace-nowrap w-max">
            {[...tickerItems, ...tickerItems].map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xs font-medium text-[#d4af37]">
                  {item.symbol}
                </span>
                <span className="text-xs font-mono font-semibold text-[var(--text-primary)]">
                  {item.price}
                </span>
                <span
                  className={cn(
                    "text-[11px] font-medium flex items-center gap-0.5",
                    item.up ? "text-[var(--accent-green)]" : "text-[var(--accent-red)]"
                  )}
                >
                  {item.up ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                  {item.change}
                </span>
                <div className="w-px h-3 bg-[var(--border)]" />
              </div>
            ))}
          </div>
        </div>
        <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[var(--bg-secondary)] to-transparent pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[var(--bg-secondary)] to-transparent pointer-events-none" />
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#d4af37]/10 border border-[#d4af37]/25">
          <div className="w-1.5 h-1.5 rounded-full bg-[#d4af37] animate-pulse-dot" />
          <span className="text-[11px] text-[#d4af37] font-medium hidden sm:block">LIVE</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[#d4af37] transition-all duration-200"
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] transition-all duration-200"
            aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ""}`}
          >
            <Bell size={15} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-[var(--accent-red)] text-[9px] text-white flex items-center justify-center font-bold">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {showNotifications && (
            <div className="absolute top-full right-0 mt-2 w-80 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl shadow-2xl overflow-hidden z-50 animate-slide-down">
              <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell size={13} className="text-[#d4af37]" />
                  <span className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[var(--accent-red)]/10 text-[var(--accent-red)] font-bold">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-[10px] text-[#d4af37] hover:text-[#f5d76e] font-medium transition-colors flex items-center gap-1"
                  >
                    <Check size={10} />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border)]">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-sm text-[var(--text-muted)]">
                    No notifications
                  </div>
                ) : (
                  notifications.map((notif) => {
                    const typeConf = NOTIF_TYPE_ICONS[notif.type];
                    const Icon = typeConf.icon;
                    return (
                      <div
                        key={notif.id}
                        onClick={() => markAsRead(notif.id)}
                        className={cn(
                          "flex items-start gap-3 px-4 py-3 hover:bg-[var(--bg-card-hover)] transition-all cursor-pointer group",
                          !notif.read && "bg-[#d4af37]/[0.03]"
                        )}
                      >
                        <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5", typeConf.cls)}>
                          <Icon size={12} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={cn("text-xs leading-tight", notif.read ? "text-[var(--text-secondary)]" : "text-[var(--text-primary)] font-semibold")}>
                            {notif.title}
                          </p>
                          <p className="text-[10px] text-[var(--text-muted)] mt-0.5 truncate">
                            {notif.message}
                          </p>
                          <span className="text-[9px] text-[var(--text-muted)] mt-1 block">
                            {notif.time}
                          </span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            dismissNotification(notif.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--accent-red)] transition-all flex-shrink-0"
                          aria-label="Dismiss notification"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Avatar */}
        <button
          className="w-8 h-8 rounded-full bg-gradient-to-br from-[#d4af37] to-[#a08520] flex items-center justify-center text-xs font-bold text-[#0a0800]"
          aria-label="User profile"
        >
          FN
        </button>
      </div>
    </header>
  );
}

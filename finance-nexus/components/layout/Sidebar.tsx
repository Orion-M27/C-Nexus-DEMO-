"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  LayoutDashboard,
  LineChart,
  Briefcase,
  Zap,
  ChevronLeft,
  ChevronRight,
  Activity,
  Settings,
  Sun,
  Moon,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", icon: LayoutDashboard, label: "Asset Hub", badge: null },
  { href: "/analytics", icon: LineChart, label: "AI Analytics", badge: "AI" },
  { href: "/portfolio", icon: Briefcase, label: "Portfolio", badge: null },
];

function SidebarContent({
  collapsed,
  setCollapsed,
  onSettingsOpen,
  onClose,
}: {
  collapsed: boolean;
  setCollapsed?: (v: boolean) => void;
  onSettingsOpen: () => void;
  onClose?: () => void;
}) {
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <>
      {/* ── Logo ── */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-[var(--border)] flex-shrink-0 overflow-hidden">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#d4af37] to-[#a08520] flex items-center justify-center flex-shrink-0 shadow-lg shadow-[rgba(212,175,55,0.15)]">
          <Zap size={16} className="text-[#0a0800]" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden flex-1">
            <span className="font-bold text-sm gradient-text tracking-wide whitespace-nowrap">
              FINANCE NEXUS
            </span>
            <p className="text-[10px] text-[var(--text-muted)] whitespace-nowrap">AI Intelligence Platform</p>
          </div>
        )}
        {/* Mobile close button */}
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden w-7 h-7 rounded-md flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-card)]"
            aria-label="Close menu"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* ── Markets Live Status ── */}
      <div
        className={cn(
          "flex items-center gap-2 px-4 py-3 border-b border-[var(--border)] flex-shrink-0",
          collapsed && "justify-center px-0"
        )}
      >
        <div className="w-2 h-2 rounded-full bg-[var(--accent-green)] animate-pulse-dot flex-shrink-0" />
        {!collapsed && (
          <span className="text-[11px] text-[var(--text-secondary)]">
            Markets Live
          </span>
        )}
      </div>

      {/* ── Navigation ── */}
      <nav className="py-3 space-y-0.5 px-2" role="navigation" aria-label="Main navigation">
        {navItems.map(({ href, icon: Icon, label, badge }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 group relative overflow-hidden",
                active
                  ? "bg-[#d4af37]/10 text-[#d4af37]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)]",
                collapsed && "justify-center px-0"
              )}
            >
              {active && (
                <div className="absolute left-0 top-1 bottom-1 w-[3px] bg-[#d4af37] rounded-full" />
              )}
              <Icon size={18} className="flex-shrink-0" />
              {!collapsed && (
                <>
                  <span className="text-sm font-medium flex-1 whitespace-nowrap">{label}</span>
                  {badge && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#d4af37]/15 text-[#d4af37] font-semibold">
                      {badge}
                    </span>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {/* ── Spacer ── */}
      <div className="flex-1" />

      {/* ── Mini Market Stats ── */}
      {!collapsed && (
        <div className="mx-2 mb-2 p-3 rounded-lg bg-gradient-to-br from-[#d4af37]/8 to-[#d4af37]/3 border border-[#d4af37]/10">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={12} className="text-[#d4af37]" />
            <span className="text-[11px] text-[var(--text-secondary)] font-medium">Market Pulse</span>
          </div>
          <div className="space-y-1.5">
            {[
              { label: "Fear & Greed", value: "72 — Greed", color: "text-[#d4af37]" },
              { label: "BTC Dom", value: "52.4%", color: "text-[#c9a84c]" },
              { label: "VIX", value: "14.2 — Low", color: "text-[var(--accent-green)]" },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex justify-between items-center">
                <span className="text-[10px] text-[var(--text-muted)]">{label}</span>
                <span className={cn("text-[10px] font-mono font-medium", color)}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Bottom Section ── */}
      <div className="border-t border-[var(--border)] px-2 py-2 space-y-1">
        <div className={cn("flex items-center", collapsed ? "justify-center" : "gap-1")}>
          {!collapsed && (
            <button
              onClick={onSettingsOpen}
              className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] transition-all duration-200"
              aria-label="Open settings"
            >
              <Settings size={15} />
              <span className="text-xs">Settings</span>
            </button>
          )}
          <button
            onClick={toggleTheme}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[#d4af37] transition-all duration-200"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>

        {/* User Avatar */}
        {!collapsed && (
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[var(--bg-card)] transition-all duration-200 cursor-pointer">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#d4af37] to-[#a08520] flex items-center justify-center text-[10px] font-bold text-[#0a0800]">
              FN
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-[var(--text-primary)] truncate">Finance User</div>
              <div className="text-[10px] text-[var(--text-muted)] truncate">Pro Account</div>
            </div>
          </div>
        )}

        {/* Collapse Toggle — desktop only */}
        {setCollapsed && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] transition-all duration-200"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {!collapsed && <span className="text-xs">Collapse</span>}
          </button>
        )}
      </div>
    </>
  );
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <>
      {/* ── Mobile Hamburger Button ── */}
      <button
        onClick={() => setMobileOpen(true)}
        className="mobile-hamburger fixed top-4 left-4 z-50 w-10 h-10 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] items-center justify-center text-[var(--text-secondary)] hover:text-[#d4af37] transition-all"
        aria-label="Open navigation menu"
      >
        <Menu size={18} />
      </button>

      {/* ── Mobile Overlay ── */}
      <div
        className={cn("sidebar-overlay lg:hidden", mobileOpen && "active")}
        onClick={() => setMobileOpen(false)}
      />

      {/* ── Mobile Drawer ── */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[260px] flex flex-col bg-[var(--bg-secondary)] border-r border-[var(--border)] transition-transform duration-300 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent
          collapsed={false}
          onSettingsOpen={() => setSettingsOpen(true)}
          onClose={() => setMobileOpen(false)}
        />
      </aside>

      {/* ── Desktop Sidebar ── */}
      <aside
        style={{ width: collapsed ? 68 : 240 }}
        className="desktop-sidebar flex-shrink-0 h-screen flex flex-col transition-all duration-300 ease-in-out border-r border-[var(--border)] bg-[var(--bg-secondary)] relative z-20"
      >
        <SidebarContent
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          onSettingsOpen={() => setSettingsOpen(true)}
        />
      </aside>

      {/* ── Settings Dialog ── */}
      {settingsOpen && <SettingsDialog onClose={() => setSettingsOpen(false)} />}
    </>
  );
}

// ─── Settings Dialog ──────────────────────────────────────────────────
function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { theme, setTheme } = useTheme();
  const [priceAlerts, setPriceAlerts] = useState(true);
  const [signalNotifs, setSignalNotifs] = useState(true);
  const [newsAlerts, setNewsAlerts] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [currency, setCurrency] = useState("USD");

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Dialog */}
      <div className="relative w-full max-w-lg bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-2xl shadow-2xl animate-fade-in-up overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5">
            <Settings size={16} className="text-[#d4af37]" />
            <h2 className="text-base font-bold text-[var(--text-primary)]">Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-md flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] transition-all"
            aria-label="Close settings"
          >
            <X size={14} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Theme */}
          <section>
            <h3 className="text-[11px] text-[var(--text-muted)] uppercase tracking-widest font-bold mb-3">
              Appearance
            </h3>
            <div className="flex gap-2">
              {(["dark", "light"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all",
                    theme === t
                      ? "bg-[#d4af37]/10 border-[#d4af37]/30 text-[#d4af37]"
                      : "border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                  )}
                >
                  {t === "dark" ? <Moon size={14} /> : <Sun size={14} />}
                  {t === "dark" ? "Dark" : "Light"}
                </button>
              ))}
            </div>
          </section>

          {/* Notifications */}
          <section>
            <h3 className="text-[11px] text-[var(--text-muted)] uppercase tracking-widest font-bold mb-3">
              Notifications
            </h3>
            <div className="space-y-3">
              <ToggleRow label="Price Alerts" checked={priceAlerts} onChange={setPriceAlerts} />
              <ToggleRow label="AI Signal Notifications" checked={signalNotifs} onChange={setSignalNotifs} />
              <ToggleRow label="Breaking News Alerts" checked={newsAlerts} onChange={setNewsAlerts} />
              <ToggleRow label="Sound Effects" checked={soundEnabled} onChange={setSoundEnabled} />
            </div>
          </section>

          {/* Data */}
          <section>
            <h3 className="text-[11px] text-[var(--text-muted)] uppercase tracking-widest font-bold mb-3">
              Data & Display
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--text-secondary)]">Refresh Interval</span>
                <select
                  value={refreshInterval}
                  onChange={(e) => setRefreshInterval(Number(e.target.value))}
                  className="bg-[var(--bg-card-hover)] border border-[var(--border)] rounded-lg px-3 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[#d4af37]/50"
                >
                  <option value={10}>10s</option>
                  <option value={30}>30s</option>
                  <option value={60}>60s</option>
                  <option value={300}>5m</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--text-secondary)]">Base Currency</span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="bg-[var(--bg-card-hover)] border border-[var(--border)] rounded-lg px-3 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[#d4af37]/50"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="THB">THB (฿)</option>
                  <option value="JPY">JPY (¥)</option>
                </select>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[var(--border)] flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] transition-all"
          >
            Cancel
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-[#d4af37] text-[#0a0800] hover:bg-[#f5d76e] transition-all"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-[var(--text-secondary)]">{label}</span>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative w-10 h-5 rounded-full transition-colors duration-200",
          checked ? "bg-[#d4af37]" : "bg-[var(--border-strong)]"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200",
            checked && "translate-x-5"
          )}
        />
      </button>
    </div>
  );
}

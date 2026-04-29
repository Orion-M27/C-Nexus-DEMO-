import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { NotificationProvider } from "@/components/providers/NotificationProvider";

export const metadata: Metadata = {
  title: "Finance Nexus — AI-Powered Financial Intelligence Platform",
  description:
    "Bloomberg-quality financial AI dashboard with real-time market data, AI signal engine, and portfolio analytics.",
  keywords: "AI trading, financial dashboard, market analysis, signal engine, portfolio tracker",
  openGraph: {
    title: "Finance Nexus — AI-Powered Financial Intelligence",
    description: "Real-time market data, AI signal engine, and portfolio analytics in one platform.",
    type: "website",
    siteName: "Finance Nexus",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-[var(--bg-primary)] text-[var(--text-primary)] antialiased overflow-hidden h-screen">
        <ThemeProvider>
          <NotificationProvider>
            <div className="flex h-screen overflow-hidden">
              <Sidebar />
              <div className="flex flex-col flex-1 overflow-hidden">
                <TopBar />
                <main className="flex-1 overflow-y-auto overflow-x-hidden">
                  {children}
                </main>
              </div>
            </div>
          </NotificationProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

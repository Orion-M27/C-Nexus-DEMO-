"use client";

import { createContext, useContext, useState, ReactNode, useCallback } from "react";

// ─── Notification Types ─────────────────────────────────────────────
export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "signal" | "price" | "news" | "system";
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllRead: () => void;
  dismissNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

// ─── Sample notifications ────────────────────────────────────────────
const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: "notif-1",
    title: "AI Signal: STRONG BUY — TSLA",
    message: "Confidence 88%. Technical + News confluence detected.",
    time: "2m ago",
    read: false,
    type: "signal",
  },
  {
    id: "notif-2",
    title: "Price Alert: BTC crossed $68,000",
    message: "Bitcoin broke through key resistance level.",
    time: "15m ago",
    read: false,
    type: "price",
  },
  {
    id: "notif-3",
    title: "Breaking News: Fed Rate Decision",
    message: "Federal Reserve signals potential rate cut in Q3.",
    time: "1h ago",
    read: false,
    type: "news",
  },
  {
    id: "notif-4",
    title: "Portfolio Update",
    message: "Your portfolio is up +2.4% today.",
    time: "3h ago",
    read: true,
    type: "system",
  },
];

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return (
    <NotificationContext.Provider
      value={{ notifications, unreadCount, markAsRead, markAllRead, dismissNotification }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}

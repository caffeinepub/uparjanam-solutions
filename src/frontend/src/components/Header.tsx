import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, Menu, MessageSquare, Search } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import type { Page } from "./Sidebar";

const PAGE_TITLES: Record<Page, string> = {
  dashboard: "Dashboard",
  loans: "Loan Management",
  "dsa-partners": "DSA Partners",
  "hr-employees": "HR & Employees",
  attendance: "Attendance",
  invoices: "Invoice Generator",
  accounting: "Accounting",
  "admin-panel": "Admin Panel",
};

const NOTIFICATIONS = [
  {
    id: 1,
    text: "New loan application received",
    time: "2 min ago",
    unread: true,
  },
  {
    id: 2,
    text: "DSA partner Kapoor Credit added",
    time: "15 min ago",
    unread: true,
  },
  {
    id: 3,
    text: "Invoice #001 generated successfully",
    time: "1 hr ago",
    unread: false,
  },
  {
    id: 4,
    text: "Attendance records updated",
    time: "3 hr ago",
    unread: false,
  },
];

const MESSAGES = [
  {
    id: 1,
    sender: "Rajesh Kumar",
    text: "Loan status update?",
    time: "5 min ago",
    unread: true,
  },
  {
    id: 2,
    sender: "Priya Sharma",
    text: "Attendance sheet is ready",
    time: "30 min ago",
    unread: true,
  },
  {
    id: 3,
    sender: "Admin",
    text: "Monthly report is due",
    time: "2 hr ago",
    unread: false,
  },
];

interface HeaderProps {
  currentPage: Page;
  userName: string;
  setSidebarOpen: (open: boolean) => void;
}

function useClickOutside(
  ref: React.RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onCloseRef.current();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [ref]);
}

export default function Header({
  currentPage,
  userName,
  setSidebarOpen,
}: HeaderProps) {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const qc = useQueryClient();
  const isAuthenticated = !!identity;
  const [notifOpen, setNotifOpen] = useState(false);
  const [msgOpen, setMsgOpen] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const notifRef = useRef<HTMLDivElement>(null);
  const msgRef = useRef<HTMLDivElement>(null);

  const closeNotif = useCallback(() => setNotifOpen(false), []);
  const closeMsg = useCallback(() => setMsgOpen(false), []);

  useClickOutside(notifRef, closeNotif);
  useClickOutside(msgRef, closeMsg);

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      qc.clear();
    } else {
      try {
        await login();
      } catch (e: any) {
        if (e?.message === "User is already authenticated") {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const unreadNotifCount = notifications.filter((n) => n.unread).length;
  const unreadMsgCount = MESSAGES.filter((m) => m.unread).length;

  return (
    <header className="fixed top-0 left-0 md:left-[240px] right-0 h-16 bg-card border-b border-border flex items-center px-4 sm:px-6 gap-3 z-40">
      {/* Hamburger — mobile only */}
      <button
        type="button"
        className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors flex-shrink-0"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open menu"
        data-ocid="header.menu.button"
      >
        <Menu size={20} className="text-foreground" />
      </button>

      <div className="flex-1 min-w-0">
        <h1 className="text-base sm:text-lg font-semibold text-foreground truncate">
          {PAGE_TITLES[currentPage]}
        </h1>
      </div>

      <div className="relative hidden md:block">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          data-ocid="header.search_input"
          placeholder="Search..."
          className="pl-9 w-52 h-8 text-sm bg-muted/50 border-border"
        />
      </div>

      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button
          type="button"
          className="relative p-2 rounded-lg hover:bg-muted transition-colors"
          data-ocid="header.notifications.button"
          onClick={() => {
            setNotifOpen((o) => !o);
            setMsgOpen(false);
          }}
        >
          <Bell size={18} className="text-muted-foreground" />
          {unreadNotifCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full" />
          )}
        </button>
        {notifOpen && (
          <div
            className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden"
            data-ocid="header.notifications.popover"
          >
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <span className="font-semibold text-sm text-foreground">
                Notifications
              </span>
              {unreadNotifCount > 0 && (
                <span className="text-xs bg-destructive/10 text-destructive px-2 py-0.5 rounded-full">
                  {unreadNotifCount} new
                </span>
              )}
            </div>
            <div className="max-h-64 overflow-y-auto">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`px-4 py-3 border-b border-border/50 last:border-0 flex items-start gap-3 ${
                    n.unread ? "bg-primary/5" : ""
                  }`}
                >
                  <div
                    className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${n.unread ? "bg-primary" : "bg-muted"}`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">{n.text}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {n.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="px-4 py-3 border-t border-border">
              <button
                type="button"
                className="w-full text-xs text-primary hover:text-primary/80 font-medium transition-colors"
                data-ocid="header.notifications.mark_all_read.button"
                onClick={() => {
                  setNotifications((prev) =>
                    prev.map((n) => ({ ...n, unread: false })),
                  );
                }}
              >
                Mark all as read
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="relative" ref={msgRef}>
        <button
          type="button"
          className="relative p-2 rounded-lg hover:bg-muted transition-colors"
          data-ocid="header.messages.button"
          onClick={() => {
            setMsgOpen((o) => !o);
            setNotifOpen(false);
          }}
        >
          <MessageSquare size={18} className="text-muted-foreground" />
          {unreadMsgCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full" />
          )}
        </button>
        {msgOpen && (
          <div
            className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden"
            data-ocid="header.messages.popover"
          >
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <span className="font-semibold text-sm text-foreground">
                Messages
              </span>
              {unreadMsgCount > 0 && (
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                  {unreadMsgCount} unread
                </span>
              )}
            </div>
            <div className="max-h-64 overflow-y-auto">
              {MESSAGES.map((m) => (
                <div
                  key={m.id}
                  className={`px-4 py-3 border-b border-border/50 last:border-0 flex items-start gap-3 ${
                    m.unread ? "bg-primary/5" : ""
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold text-xs flex-shrink-0">
                    {m.sender[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {m.sender}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {m.text}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {m.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="px-4 py-3 border-t border-border">
              <button
                type="button"
                className="w-full text-xs text-primary hover:text-primary/80 font-medium transition-colors"
              >
                View all messages
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold text-sm flex-shrink-0">
          {userName ? userName[0].toUpperCase() : "U"}
        </div>
        <Button
          data-ocid="header.auth.button"
          size="sm"
          variant={isAuthenticated ? "outline" : "default"}
          onClick={handleAuth}
          disabled={loginStatus === "logging-in"}
          className="text-xs"
        >
          {loginStatus === "logging-in"
            ? "Logging in..."
            : isAuthenticated
              ? "Logout"
              : "Login"}
        </Button>
      </div>
    </header>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  CalendarDays,
  CheckCheck,
  ClipboardList,
  Home,
  LogOut,
  Menu,
  Package,
  ShieldAlert,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { RollLabel } from "@/components/ui/RollLabel";
import { cn, formatDateTime, getInitials } from "@/lib/utils";
import { canManageInventory, ROLE_LABELS, type UserRole } from "@/lib/constants";

export interface ShellUser {
  id: string;
  name: string;
  email: string;
  role: string;
  studentId?: string | null;
  sport?: string | null;
  avatarColor?: string | null;
  borrowRestricted?: boolean;
  restrictionReason?: string | null;
}

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export function AppShell({
  user,
  children,
}: {
  user: ShellUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const isStaff = canManageInventory(user.role);

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/inventory", label: "Equipment", icon: Package },
    { href: "/borrows", label: "Borrows", icon: ClipboardList },
    { href: "/sessions", label: "Schedule", icon: CalendarDays },
    ...(isStaff
      ? [
          { href: "/reports", label: "Reports", icon: BarChart3 },
          { href: "/team", label: "Roster", icon: Users },
        ]
      : []),
  ];

  async function loadNotifications() {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch {
      // Ignore transient network errors
    }
  }

  useEffect(() => {
    loadNotifications();
  }, [pathname]);

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Top Full-Width Website Navigation Bar */}
      <header className="no-print sticky top-0 z-40 border-b border-white/10 bg-[#120D0A] text-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center" title="Go to Home">
              <BrandLogo />
            </Link>

            {/* Desktop Horizontal Nav Links */}
            <nav className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group rounded-full px-3.5 py-2 text-sm font-medium transition",
                      active
                        ? "bg-white/15 text-white"
                        : "text-stone-300 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <RollLabel hoverClassName="text-orange-400">
                      {item.label}
                    </RollLabel>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setNotifOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-stone-200 transition hover:bg-white/15"
              aria-label="Open notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            <Link
              href="/profile"
              title="View Profile"
              className="hidden items-center gap-2.5 rounded-full border border-white/10 bg-white/5 py-1 pl-1.5 pr-3 transition hover:border-orange-500/60 hover:bg-white/10 sm:flex"
            >
              <div
                className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white"
                style={{ backgroundColor: user.avatarColor || "#059669" }}
              >
                {getInitials(user.name)}
              </div>
              <div className="text-left leading-tight">
                <p className="text-xs font-semibold text-white">{user.name}</p>
                <p className="text-[10px] text-orange-300">
                  {ROLE_LABELS[user.role as UserRole] || user.role}
                </p>
              </div>
            </Link>

            <button
              onClick={handleLogout}
              className="group hidden items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-2 text-xs font-semibold text-stone-300 transition hover:border-orange-500/50 hover:bg-white/10 hover:text-white md:inline-flex"
              title="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <RollLabel hoverClassName="text-orange-400">Sign Out</RollLabel>
            </button>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white md:hidden"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#18110D] px-4 py-3 md:hidden">
            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium",
                      active
                        ? "bg-orange-500 text-white"
                        : "text-stone-300 hover:bg-white/10"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium",
                  pathname === "/profile"
                    ? "bg-orange-500 text-white"
                    : "text-stone-300 hover:bg-white/10"
                )}
              >
                <UserIcon className="h-4 w-4" />
                My Profile
              </Link>
              <button
                onClick={handleLogout}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-rose-300 hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Borrow Restriction Banner */}
      {user.borrowRestricted && (
        <div className="no-print border-b border-rose-200 bg-rose-50 px-4 py-2.5 text-rose-900">
          <div className="mx-auto flex max-w-7xl items-center gap-2.5 text-xs sm:text-sm">
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600" />
            <p>
              <strong>Borrowing Restricted:</strong>{" "}
              {user.restrictionReason ||
                "Return overdue gear and request clearance from a Coach, Captain, or Equipment Manager."}
            </p>
          </div>
        </div>
      )}

      {/* Spacious Website Main Content */}
      <main className="fade-page mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
        {children}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} CampusGear. All rights reserved.
      </footer>

      {/* Notifications Slide-Over */}
      {notifOpen && (
        <div className="fade-overlay fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]">
          <div className="fade-modal flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Notifications
                </h2>
                <p className="text-xs text-slate-500">
                  Session updates &amp; gear alerts
                </p>
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                  >
                    <CheckCheck className="h-4 w-4" />
                    Mark read
                  </button>
                )}
                <button
                  onClick={() => setNotifOpen(false)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {notifications.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  No notifications right now.
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={async () => {
                      if (!n.isRead) {
                        await fetch("/api/notifications", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: n.id }),
                        });
                      }
                      setNotifOpen(false);
                      if (n.link) router.push(n.link);
                    }}
                    className={cn(
                      "cursor-pointer rounded-xl border p-3.5 transition hover:border-orange-300",
                      n.isRead
                        ? "border-slate-200 bg-white"
                        : "border-orange-200 bg-orange-50/50"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {n.title}
                      </p>
                      {!n.isRead && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-orange-500" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{n.message}</p>
                    <p className="mt-2 text-[11px] text-slate-400">
                      {formatDateTime(n.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

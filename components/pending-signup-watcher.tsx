"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, UserPlus, X } from "lucide-react";
import { formatDate } from "@/lib/utils";

type UserRecord = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  subscriptionStatus: string;
};

type ToastRecord = {
  id: string;
  title: string;
  subtitle: string;
  createdAt: string;
};

const POLL_MS = 8000;
const TOAST_MS = 12000;

export function PendingSignupWatcher() {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const seededIds = useRef<Set<string>>(new Set());
  const initialized = useRef(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      void Notification.requestPermission();
    }

    let active = true;

    const pollPendingUsers = async () => {
      try {
        const response = await fetch("/api/admin/users", {
          cache: "no-store"
        });

        if (!response.ok) return;

        const payload = (await response.json()) as { users: UserRecord[] };
        const pendingUsers = payload.users.filter((user) => user.subscriptionStatus === "PENDING");

        if (!initialized.current) {
          pendingUsers.forEach((user) => seededIds.current.add(user.id));
          initialized.current = true;
          return;
        }

        const newPendingUsers = pendingUsers.filter((user) => !seededIds.current.has(user.id));
        if (newPendingUsers.length === 0) return;

        newPendingUsers.forEach((user) => {
          seededIds.current.add(user.id);

          const toast: ToastRecord = {
            id: user.id,
            title: "New Registration Request",
            subtitle: `${user.name} (${user.email}) applied for approval.`,
            createdAt: user.createdAt
          };

          setToasts((current) => [toast, ...current].slice(0, 4));

          if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
            new Notification("Sofra Admin", {
              body: `${user.name} requested registration approval.`
            });
          }

          window.setTimeout(() => {
            setToasts((current) => current.filter((item) => item.id !== toast.id));
          }, TOAST_MS);
        });
      } catch {
        // Silent fail for polling loop to keep UI stable
      }
    };

    void pollPendingUsers();
    const interval = window.setInterval(() => {
      if (!active) return;
      void pollPendingUsers();
    }, POLL_MS);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const hasToasts = useMemo(() => toasts.length > 0, [toasts.length]);

  if (!hasToasts) return null;

  return (
    <div className="fixed left-3 right-3 top-20 z-[70] w-auto max-w-[390px] space-y-3 sm:left-auto sm:right-4 sm:top-24 md:right-8">
      {toasts.map((toast) => (
        <div
          className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-xl ring-1 ring-slate-200"
          key={toast.id}
        >
          <div className="flex items-start gap-3">
            <div className="mt-1 rounded-xl bg-indigo-100 p-2 text-indigo-600">
              <Bell className="h-4 w-4" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
              <p className="mt-1 text-sm text-slate-600">{toast.subtitle}</p>
              <p className="mt-2 text-xs text-slate-500">Applied: {formatDate(toast.createdAt)}</p>

              <Link className="button-primary mt-3 inline-flex gap-2 px-3 py-1.5 text-xs" href="/users">
                <UserPlus className="h-3.5 w-3.5" />
                Review and Activate
              </Link>
            </div>

            <button
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))}
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}


"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, getAccountDetails, getAccounts, getAssociateRegistrations } from "../lib/api";
import {
  getRegistrationNotifications,
  markAllRegistrationNotificationsRead,
  markRegistrationNotificationRead,
  subscribeToRegistrationNotifications,
  updateRegistrationNotifications,
  type RegistrationNotification,
} from "../lib/registration-notification-memory";
import { Icon } from "./icons";

const dateTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
const emptyNotifications: RegistrationNotification[] = [];

export default function RegistrationNotifications({ enabled, label }: { enabled: boolean; label: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [identityWarning, setIdentityWarning] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const notifications = useSyncExternalStore(
    subscribeToRegistrationNotifications,
    getRegistrationNotifications,
    () => emptyNotifications,
  );
  const unreadCount = notifications.filter((item) => !item.read).length;

  const refresh = useCallback(async (initial = false) => {
    if (initial) setLoading(true);
    setError("");
    try {
      const registrations = await getAssociateRegistrations("PENDING");
      const existing = new Map(getRegistrationNotifications().map((item) => [item.id, item]));
      const unresolved = registrations.filter((item) => !existing.has(item.id));
      const requestedAuthIds = new Set(unresolved.map((item) => item.applicant_auth_user_id));
      const detailsByAuthId = new Map<string, { displayName: string; sgId: string | null; username: string | null }>();

      if (requestedAuthIds.size > 0) {
        const accounts = (await getAccounts()).filter((item) =>
          item.account_type === "ASSOCIATE" || (item.account_type === "OFFICE" && item.office_role === "IN_OFFICE_ASSOCIATE"),
        );
        let detailLookupFailed = false;
        for (let start = 0; start < accounts.length; start += 8) {
          const batch = accounts.slice(start, start + 8);
          const results = await Promise.all(batch.map(async (account) => {
            try {
              return await getAccountDetails(account.id);
            } catch (cause) {
              if (cause instanceof ApiError && cause.status === 404) return null;
              detailLookupFailed = true;
              return null;
            }
          }));
          for (const detail of results) {
            if (detail && requestedAuthIds.has(detail.auth_user_id)) {
              detailsByAuthId.set(detail.auth_user_id, {
                displayName: detail.display_name,
                sgId: detail.sg_id,
                username: detail.username,
              });
            }
          }
        }
        setIdentityWarning(detailLookupFailed || [...requestedAuthIds].some((id) => !detailsByAuthId.has(id)));
      } else {
        setIdentityWarning(false);
      }

      updateRegistrationNotifications(registrations.map((registration) => {
        const existingItem = existing.get(registration.id);
        const matched = detailsByAuthId.get(registration.applicant_auth_user_id);
        return {
          id: registration.id,
          applicantName: existingItem?.applicantName ?? matched?.displayName ?? null,
          associateId: existingItem?.associateId ?? matched?.sgId ?? null,
          username: existingItem?.username ?? matched?.username ?? null,
          createdAt: registration.created_at,
        };
      }));
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        router.replace("/login");
        return;
      }
      if (cause instanceof ApiError && cause.status === 403) {
        setError("Your account is not allowed to view registration notifications.");
      } else {
        setError("Unable to load registration notifications. Try again shortly.");
      }
    } finally {
      if (initial) setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!enabled) return;
    const initialTimer = window.setTimeout(() => void refresh(), 0);
    const timer = window.setInterval(() => void refresh(), 30_000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(timer);
    };
  }, [enabled, refresh]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!panelRef.current?.contains(event.target as Node) && !buttonRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!enabled) {
    return <span aria-hidden="true" className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-800"><Icon name="bell" className="h-6 w-6" /></span>;
  }

  return (
    <div className="relative">
      <button ref={buttonRef} type="button" aria-label={unreadCount ? `${label}, ${unreadCount} unread` : label} aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen((value) => !value)} className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        <Icon name="bell" className="h-6 w-6" />
        {unreadCount > 0 && <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 flex min-h-4 min-w-4 items-center justify-center rounded-full border-2 border-white bg-red-500 px-0.5 text-[9px] font-bold leading-none text-white">{unreadCount > 9 ? "9+" : unreadCount}</span>}
      </button>
      {open && <div ref={panelRef} role="dialog" aria-label="Associate registration notifications" className="absolute right-0 top-12 z-50 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <div><h2 className="font-semibold text-slate-900">Notifications</h2><p className="text-xs text-slate-500">{unreadCount} unread</p></div>
          <button type="button" onClick={markAllRegistrationNotificationsRead} disabled={unreadCount === 0} className="text-xs font-semibold text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:text-slate-400 disabled:no-underline">Mark all as read</button>
        </div>
        <div className="max-h-[min(70vh,28rem)] overflow-y-auto">
          {loading && notifications.length === 0 ? <p role="status" className="px-4 py-8 text-center text-sm text-slate-500">Loading notifications…</p>
            : error && notifications.length === 0 ? <div className="space-y-3 px-4 py-6 text-center"><p role="alert" className="text-sm text-red-700">{error}</p><button type="button" onClick={() => void refresh(true)} className="text-sm font-semibold text-primary hover:underline">Retry</button></div>
              : notifications.length === 0 ? <p className="px-4 py-8 text-center text-sm text-slate-500">No pending Associate registration notifications.</p>
                : <ul className="divide-y divide-slate-100">
                  {notifications.map((item) => <li key={item.id} className={`relative px-4 py-3 ${item.read ? "bg-white" : "bg-blue-50/60"}`}>
                    <Link href="/associates/approvals" onClick={() => { markRegistrationNotificationRead(item.id); setOpen(false); }} className="block rounded-md pr-12 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                      <span className="block truncate text-sm font-semibold text-slate-900">{item.applicantName || "Applicant details unavailable"}</span>
                      {(item.associateId || item.username) && <span className="mt-0.5 block truncate text-xs text-slate-600">{[item.associateId, item.username].filter(Boolean).join(" · ")}</span>}
                      <span className="mt-1 block text-sm leading-5 text-slate-700">New Associate registration awaiting approval</span>
                      <time className="mt-1 block text-xs text-slate-500" dateTime={item.createdAt}>{dateTime.format(new Date(item.createdAt))}</time>
                    </Link>
                    {!item.read && <button type="button" aria-label={`Mark ${item.applicantName || "notification"} as read`} onClick={() => markRegistrationNotificationRead(item.id)} className="absolute right-3 top-3 rounded-md px-2 py-1 text-[11px] font-semibold text-primary hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Mark read</button>}
                  </li>)}
                </ul>}
        </div>
        {identityWarning && notifications.length > 0 && <p className="border-t border-amber-100 bg-amber-50 px-4 py-2 text-xs leading-5 text-amber-900">Some applicant details are unavailable from the account lookup.</p>}
        {error && notifications.length > 0 && <p role="alert" className="border-t border-red-100 px-4 py-2 text-xs text-red-700">{error}</p>}
        <div className="border-t border-slate-100 px-4 py-2 text-right"><button type="button" onClick={() => void refresh(true)} disabled={loading} className="text-xs font-semibold text-slate-600 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50">{loading ? "Refreshing…" : "Refresh"}</button></div>
      </div>}
    </div>
  );
}

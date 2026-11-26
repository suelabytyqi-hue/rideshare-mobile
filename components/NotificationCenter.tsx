"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type NotificationItem = {
  id: string;
  requestId: string;
  tripId: string;
  kind: "pranuar" | "refuzuar";
  createdAt: string;
  readAt: string | null;
  driverName: string;
  origin: string;
  destination: string;
  departureTime: string;
};

type ReadResult = {
  id: string;
  requestId: string;
  tripId: string;
  readAt: string;
};

const seenNotificationStorageKey = "rideshare-notifications-seen";

export default function NotificationCenter() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [open, setOpen] = useState(false);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<NotificationItem | null>(null);
  const pollingRef = useRef(false);
  const loadedRef = useRef(false);
  const seenIdsRef = useRef(new Set<string>());
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let stopped = false;

    async function refresh() {
      if (pollingRef.current || stopped) return;
      pollingRef.current = true;

      try {
        const response = await fetch("/api/njoftimet", { cache: "no-store" });
        if (!response.ok) throw new Error("Njoftimet nuk mund të rifreskoheshin.");
        const result = await response.json() as { notifications?: NotificationItem[] };
        if (!Array.isArray(result.notifications)) throw new Error("Lista e njoftimeve nuk është e vlefshme.");

        if (!stopped) {
          const current = result.notifications;
          let shouldNotify = loadedRef.current;
          if (!loadedRef.current) {
            try {
              const stored = window.sessionStorage.getItem(seenNotificationStorageKey);
              if (stored !== null) {
                const ids: unknown = JSON.parse(stored);
                if (Array.isArray(ids)) {
                  ids.filter((id): id is string => typeof id === "string")
                    .forEach((id) => seenIdsRef.current.add(id));
                }
                shouldNotify = true;
              }
            } catch {
              shouldNotify = false;
            }
            loadedRef.current = true;
          }

          const fresh = current.filter((item) => !seenIdsRef.current.has(item.id));
          current.forEach((item) => seenIdsRef.current.add(item.id));
          if (shouldNotify && fresh.length > 0) {
            setToast(fresh[0]);
            if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
            toastTimerRef.current = window.setTimeout(() => setToast(null), 6500);
          }
          try {
            window.sessionStorage.setItem(
              seenNotificationStorageKey,
              JSON.stringify([...seenIdsRef.current]),
            );
          } catch {
            // The in-memory set still prevents repeat toasts on this page.
          }
          setNotifications(current);
          setError(null);
        }
      } catch (refreshError) {
        if (!stopped) {
          console.error("Njoftimet nuk u rifreskuan.", refreshError);
          setError("Njoftimet nuk po rifreskohen.");
        }
      } finally {
        pollingRef.current = false;
      }
    }

    void refresh();
    const timer = window.setInterval(() => void refresh(), 5000);
    window.addEventListener("online", refresh);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      window.removeEventListener("online", refresh);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const unreadCount = notifications.filter((item) => item.readAt === null).length;

  async function openNotification(item: NotificationItem) {
    if (openingId) return;
    setOpeningId(item.id);
    setError(null);

    try {
      const response = await fetch(`/api/njoftimet/${encodeURIComponent(item.id)}/lexo`, {
        method: "POST",
        cache: "no-store",
      });
      const result = await response.json() as { notification?: ReadResult; error?: string };
      if (!response.ok || !result.notification) {
        throw new Error(result.error ?? "Njoftimi nuk mund të hapej.");
      }

      const confirmed = result.notification;
      setNotifications((current) => current.map((notification) =>
        notification.id === confirmed.id
          ? { ...notification, readAt: confirmed.readAt }
          : notification,
      ));
      setOpen(false);
      setToast(null);
      router.push(`/udhetimi/${encodeURIComponent(confirmed.tripId)}?kerkesa=${encodeURIComponent(confirmed.requestId)}`);
    } catch (openError) {
      console.error("Njoftimi nuk mund të hapej.", openError);
      setError(openError instanceof Error ? openError.message : "Njoftimi nuk mund të hapej.");
    } finally {
      setOpeningId(null);
    }
  }

  function message(item: NotificationItem) {
    return item.kind === "pranuar"
      ? `${item.driverName} e pranoi kërkesën`
      : `${item.driverName} e refuzoi kërkesën`;
  }

  return (
    <div className="notification-center">
      <button
        className="notification-trigger"
        type="button"
        aria-label={`Njoftimet, ${unreadCount} të palexuara`}
        aria-expanded={open}
        aria-controls="notification-popover"
        onClick={() => setOpen((value) => !value)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none">
          <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="notification-count" aria-hidden="true">{unreadCount}</span>
      </button>

      {open && (
        <section className="notification-popover" id="notification-popover" aria-label="Njoftimet e tua">
          <div className="notification-heading">
            <h2>Njoftimet</h2>
            <span>{unreadCount} të palexuara</span>
          </div>
          {error && <p className="notification-error" role="alert">{error}</p>}
          {notifications.length === 0 ? (
            <p className="notification-empty">Ende pa njoftime</p>
          ) : (
            <ul className="notification-list">
              {notifications.map((item) => (
                <li key={item.id}>
                  <button
                    className={`notification-item${item.readAt ? "" : " notification-unread"}`}
                    type="button"
                    onClick={() => void openNotification(item)}
                    disabled={openingId !== null}
                  >
                    <span className="notification-item-topline">
                      <strong>{message(item)}</strong>
                      {!item.readAt && <span className="notification-unread-dot" aria-label="E palexuar" />}
                    </span>
                    <span>Kërkesa {item.requestId} · udhëtimi {item.tripId}</span>
                    <span>{item.origin} → {item.destination} · {item.departureTime}</span>
                    <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString("sq-XK", { dateStyle: "short", timeStyle: "short" })}</time>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {toast && (
        <button className="notification-toast" type="button" onClick={() => void openNotification(toast)}>
          <span className="notification-toast-icon" aria-hidden="true">✓</span>
          <span><strong>{message(toast)}</strong><small>Kërkesa {toast.requestId} · udhëtimi {toast.tripId}</small></span>
        </button>
      )}
    </div>
  );
}
import { useSyncExternalStore } from 'react';
import { notifications } from '../data/mock';

let readIds = new Set(notifications.filter((n) => n.read).map((n) => n.id));
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function markNotificationRead(id: string) {
  if (readIds.has(id)) return;
  readIds = new Set(readIds).add(id);
  listeners.forEach((l) => l());
}

export function markAllNotificationsRead() {
  readIds = new Set(notifications.map((n) => n.id));
  listeners.forEach((l) => l());
}

export function useNotifications() {
  const ids = useSyncExternalStore(subscribe, () => readIds);
  const items = notifications.map((n) => ({ ...n, read: ids.has(n.id) }));
  return { items, unread: items.filter((n) => !n.read).length };
}

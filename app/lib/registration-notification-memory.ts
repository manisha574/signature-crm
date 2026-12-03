export type RegistrationNotification = {
  id: string;
  applicantName: string | null;
  associateId: string | null;
  username: string | null;
  createdAt: string;
  read: boolean;
};

let notifications: RegistrationNotification[] = [];
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function getRegistrationNotifications() {
  return notifications;
}

export function subscribeToRegistrationNotifications(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updateRegistrationNotifications(
  current: Omit<RegistrationNotification, "read">[],
) {
  const previousById = new Map(notifications.map((item) => [item.id, item]));
  notifications = current.map((item) => ({
    ...item,
    read: previousById.get(item.id)?.read ?? false,
  }));
  emit();
}

export function markRegistrationNotificationRead(id: string) {
  notifications = notifications.map((item) => item.id === id ? { ...item, read: true } : item);
  emit();
}

export function markAllRegistrationNotificationsRead() {
  notifications = notifications.map((item) => ({ ...item, read: true }));
  emit();
}

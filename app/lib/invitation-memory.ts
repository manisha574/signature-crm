"use client";

type PendingInvitation = {
  registrationId: string;
  token?: string;
  invitationUrl?: string;
  expiresAt?: string;
};

const invitations = new Map<string, PendingInvitation>();
let currentRegistrationId: string | null = null;
const invitationLinkEvent = "signature-crm:invitation-link-change";

function notifySubscribers() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(invitationLinkEvent));
}

export function retainInvitationToken(registrationId: string, token?: string) {
  if (token) invitations.set(registrationId, { registrationId, token });
  else invitations.delete(registrationId);
  currentRegistrationId = registrationId;
  notifySubscribers();
}

export function getRetainedInvitation(registrationId: string) {
  return invitations.get(registrationId) ?? null;
}

export function storeValidatedInvitationUrl(registrationId: string, invitationUrl: string, expiresAt: string) {
  if (!invitations.has(registrationId)) return false;
  invitations.set(registrationId, { registrationId, invitationUrl, expiresAt });
  currentRegistrationId = registrationId;
  notifySubscribers();
  return true;
}

export function clearRetainedInvitation(registrationId: string) {
  if (!invitations.delete(registrationId)) return;
  if (currentRegistrationId === registrationId) currentRegistrationId = null;
  notifySubscribers();
}

export function clearInvitationMemory() {
  invitations.clear();
  currentRegistrationId = null;
  notifySubscribers();
}

export function getCurrentInvitationUrl() {
  const currentInvitation = currentRegistrationId ? invitations.get(currentRegistrationId) : null;
  if (!currentInvitation?.invitationUrl || !currentInvitation.expiresAt) return "";
  return Date.parse(currentInvitation.expiresAt) > Date.now() ? currentInvitation.invitationUrl : "";
}

export function subscribeToInvitationUrl(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  let expiryTimer: number | undefined;
  const scheduleExpiry = () => {
    if (expiryTimer !== undefined) window.clearTimeout(expiryTimer);
    const currentInvitation = currentRegistrationId ? invitations.get(currentRegistrationId) : null;
    const expiresAt = currentInvitation?.expiresAt;
    if (expiresAt) {
      const remaining = Date.parse(expiresAt) - Date.now();
      if (remaining > 0) expiryTimer = window.setTimeout(callback, remaining);
    }
  };
  const refresh = () => {
    callback();
    scheduleExpiry();
  };
  window.addEventListener(invitationLinkEvent, refresh);
  scheduleExpiry();
  return () => {
    window.removeEventListener(invitationLinkEvent, refresh);
    if (expiryTimer !== undefined) window.clearTimeout(expiryTimer);
  };
}

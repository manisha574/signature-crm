"use client";

export default function SignOutButton() {
  async function signOut() {
    try {
      await fetch("/api/v1/auth/logout", { method: "POST" });
    } finally {
      window.location.href = "/login";
    }
  }
  return (
    <button type="button" onClick={signOut}>
      Sign out
    </button>
  );
}
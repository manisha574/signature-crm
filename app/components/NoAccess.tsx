"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NoAccess() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function signOut() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/v1/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        setError("Unable to sign out. Please try again.");
        return;
      }

      router.push("/login");
    } catch {
      setError("Unable to sign out. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-[#f8f3ea] px-5 text-[#282522]">
      <section aria-labelledby="no-access-title" className="w-full max-w-md rounded-xl border border-[#ded8d0] bg-white p-8 text-center shadow-sm">
        <h1 id="no-access-title" className="font-serif text-3xl font-semibold text-[#382e25]">
          No access for this account
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#625e59]">
          This signed-in account is not mapped to a dashboard or is not currently allowed to access the application.
        </p>
        {error && <p role="alert" className="mt-4 text-sm font-medium text-red-700">{error}</p>}
        <button
          type="button"
          onClick={signOut}
          disabled={loading}
          className="mt-6 min-h-12 rounded-md border-b-[3px] border-[#a8803e] bg-[#373330] px-6 font-semibold text-white transition-colors hover:bg-[#282522] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a8803e] disabled:cursor-wait disabled:opacity-70"
        >
          {loading ? "Signing out…" : "Sign out"}
        </button>
      </section>
    </main>
  );
}

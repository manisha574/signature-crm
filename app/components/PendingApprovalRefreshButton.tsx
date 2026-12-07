"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, getMyIdentity } from "../lib/api";
import { checkApprovalStatusFromApi } from "../lib/pending-approval-status";

export default function PendingApprovalRefreshButton({
  registrationStatus,
}: {
  registrationStatus: string | null;
}) {
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleCheckStatus() {
    if (checking) return;
    setChecking(true);
    setStatusMessage("");
    setErrorMessage("");
    try {
      const result = await checkApprovalStatusFromApi(getMyIdentity);
      if (result.shouldRefreshDashboard) {
        setStatusMessage("Account activated. Loading your dashboard…");
        router.refresh();
        return;
      }
      setStatusMessage(
        registrationStatus === "APPROVED"
          ? `Registration is approved, but account status is still ${result.accountStatus}. Please check again later or contact the Admin team.`
          : `Current account status is ${result.accountStatus}. Full dashboard access starts once Admin activation is complete.`,
      );
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        router.replace("/login");
        return;
      }
      setErrorMessage(
        cause instanceof ApiError
          ? cause.message
          : "Unable to check approval status right now. Please try again.",
      );
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="mt-4 space-y-2">
      <button
        type="button"
        onClick={() => void handleCheckStatus()}
        disabled={checking}
        className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-60"
      >
        {checking ? "Checking Status…" : "Check Approval Status"}
      </button>
      {statusMessage && (
        <p role="status" className="text-sm font-medium text-amber-950">
          {statusMessage}
        </p>
      )}
      {errorMessage && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

import { Suspense } from "react";
import PaymentsRoute from "@/app/components/payments/PaymentsRoute";

export default function PaymentsOverviewPage() {
  return <Suspense fallback={<div className="p-6 text-sm text-slate-600">Loading Payments…</div>}><PaymentsRoute section="overview" /></Suspense>;
}

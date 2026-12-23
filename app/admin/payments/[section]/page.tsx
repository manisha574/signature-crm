import { notFound } from "next/navigation";
import { Suspense } from "react";
import PaymentsRoute from "@/app/components/payments/PaymentsRoute";
import { isPaymentSection } from "@/app/lib/payments-navigation";

async function PaymentsSectionContent({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!isPaymentSection(section) || section === "overview") notFound();
  return <PaymentsRoute section={section} />;
}

export default function PaymentsSectionPage({ params }: { params: Promise<{ section: string }> }) {
  return <Suspense fallback={<div className="p-6 text-sm text-slate-600">Loading Payments…</div>}><PaymentsSectionContent params={params} /></Suspense>;
}

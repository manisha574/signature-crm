import type { Metadata } from "next";
import { Suspense } from "react";
import JoinAssociateExperience from "../components/JoinAssociateExperience";

export const metadata: Metadata = {
  title: "Associate Joining Form | Signature Developers CRM",
  description: "Complete your Signature Developers Associate joining application.",
};

export default function JoinPage() {
  return <Suspense fallback={<main className="flex min-h-svh items-center justify-center bg-slate-50 px-4 text-sm text-slate-600">Loading joining form…</main>}><JoinAssociateExperience /></Suspense>;
}

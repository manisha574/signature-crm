import type { Metadata } from "next";
import PaWorkspacePage from "../../components/pa/PaWorkspacePage";
export const metadata: Metadata = { title: "EMI Management | Signature Developers CRM" };
export const instant = false;
export default function EmiPage() { return <PaWorkspacePage pageKey="emi" />; }

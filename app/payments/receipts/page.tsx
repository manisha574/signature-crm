import type { Metadata } from "next";
import PaWorkspacePage from "../../components/pa/PaWorkspacePage";
export const metadata: Metadata = { title: "Payment Receipts | Signature Developers CRM" };
export const instant = false;
export default function ReceiptsPage() { return <PaWorkspacePage pageKey="receipts" />; }

import type { Metadata } from "next";
import PaWorkspacePage from "../components/pa/PaWorkspacePage";
export const metadata: Metadata = { title: "My Commission | Signature Developers CRM" };
export const instant = false;
export default function CommissionPage() { return <PaWorkspacePage pageKey="commission" />; }

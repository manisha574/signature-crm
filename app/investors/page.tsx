import type { Metadata } from "next";
import PaWorkspacePage from "../components/pa/PaWorkspacePage";
export const metadata: Metadata = { title: "Investors | Signature Developers CRM" };
export const instant = false;
export default function InvestorsPage() { return <PaWorkspacePage pageKey="investors" />; }

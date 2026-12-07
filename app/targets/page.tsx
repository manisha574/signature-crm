import type { Metadata } from "next";
import PaWorkspacePage from "../components/pa/PaWorkspacePage";
export const metadata: Metadata = { title: "My Targets | Signature Developers CRM" };
export const instant = false;
export default function TargetsPage() { return <PaWorkspacePage pageKey="targets" />; }

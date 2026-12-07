import type { Metadata } from "next";
import PaWorkspacePage from "../components/pa/PaWorkspacePage";
export const metadata: Metadata = { title: "Customers | Signature Developers CRM" };
export const instant = false;
export default function CustomersPage() { return <PaWorkspacePage pageKey="customers" />; }

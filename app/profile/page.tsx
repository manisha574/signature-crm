import type { Metadata } from "next";
import PaWorkspacePage from "../components/pa/PaWorkspacePage";
export const metadata: Metadata = { title: "Profile & Settings | Signature Developers CRM" };
export const instant = false;
export default function ProfilePage() { return <PaWorkspacePage pageKey="profile" />; }

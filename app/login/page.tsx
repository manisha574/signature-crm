import type { Metadata } from "next";
import { cookies } from "next/headers";
import LoginExperience from "../components/LoginExperience";
import { isDashboardRole } from "../lib/dashboards";

export const metadata: Metadata = {
  title: "Sign In | Signature Developers CRM",
  description: "Secure access to the Signature Developers CRM.",
};

export default async function LoginPage() {
  const previewEnabled = process.env.NEXT_PUBLIC_ENABLE_ROLE_PREVIEW === "true";
  const cookieStore = await cookies();
  const cookieRole = cookieStore.get("dashboard-role-preview")?.value;
  const role = previewEnabled && isDashboardRole(cookieRole) ? cookieRole : "pa";

  return <LoginExperience role={role} />;
}

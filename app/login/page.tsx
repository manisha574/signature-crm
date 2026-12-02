import type { Metadata } from "next";
import LoginExperience from "../components/LoginExperience";

export const metadata: Metadata = {
  title: "Sign In | Signature Developers CRM",
  description: "Secure access to the Signature Developers CRM.",
};

export default function LoginPage() {
  return <LoginExperience />;
}

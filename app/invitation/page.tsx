import type { Metadata } from "next";
import InvitationAcceptance from "../components/InvitationAcceptance";

export const metadata: Metadata = {
  title: "Accept Invitation | Signature Developers CRM",
  description: "Set up your Signature Developers CRM account password.",
};

export default function InvitationPage() {
  return <InvitationAcceptance />;
}

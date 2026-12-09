import { connection } from "next/server";
import DashboardJoiningForm from "../components/associates/DashboardJoiningForm";

export const metadata = {
  title: "Associate Joining Form | Signature Developers CRM",
  description: "Complete the Associate joining details shared by your sponsor.",
};

export const instant = false;

export default async function JoinPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  await connection();
  const { token } = await searchParams;
  return <DashboardJoiningForm token={token ?? ""} />;
}

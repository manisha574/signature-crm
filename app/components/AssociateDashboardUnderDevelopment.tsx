import SignOutButton from "./SignOutButton";

export default function AssociateDashboardUnderDevelopment({
  name,
  rank,
  accountStatus,
}: {
  name: string;
  rank: string;
  accountStatus: string;
}) {
  const isPending = accountStatus === "PENDING_APPROVAL";

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground sm:p-8">
      <section className="w-full max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-sidebar px-5 py-4 text-white sm:px-7">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">Signature Developers CRM</p>
          <h1 className="mt-1 text-xl font-bold">{rank} Dashboard</h1>
        </div>
        <div className="p-5 sm:p-7">
          {isPending && (
            <p role="status" className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950">
              Pending Approval — your account remains restricted until an Admin or Super Admin approves it.
            </p>
          )}
          <h2 className="text-2xl font-bold text-slate-950">Dashboard under development</h2>
          <p className="mt-2 leading-6 text-slate-700">
            Hello, {name}. Your account is recognized as {rank}; its dedicated dashboard is not available yet.
          </p>
          {!isPending && <p className="mt-2 text-sm text-slate-600">Your role, rank, and approval status are unchanged.</p>}
          <div className="mt-6">
            <SignOutButton compact />
          </div>
        </div>
      </section>
    </main>
  );
}

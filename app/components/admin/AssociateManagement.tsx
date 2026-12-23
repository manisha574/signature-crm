"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ApiError, getAccounts, getAccountDetails, setAccountStatus, type AccountDetails, type AccountSummary } from "../../lib/api";
import { Icon } from "../icons";

export function AssociateList({ canSuspend = false }: { canSuspend?: boolean }) {
  const [accounts, setAccounts] = useState<AccountSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [rank, setRank] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [suspendTarget, setSuspendTarget] = useState<AccountSummary | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const rows = await getAccounts();
      setAccounts(rows.filter((row) => row.account_type === "ASSOCIATE" || (row.account_type === "OFFICE" && row.office_role === "IN_OFFICE_ASSOCIATE")));
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Unable to load associates.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getAccounts()
      .then((rows) => {
        if (active) setAccounts(rows.filter((row) => row.account_type === "ASSOCIATE" || (row.account_type === "OFFICE" && row.office_role === "IN_OFFICE_ASSOCIATE")));
      })
      .catch((cause) => {
        if (active) setError(cause instanceof ApiError ? cause.message : "Unable to load associates.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const visible = useMemo(() => accounts.filter((account) => {
    const haystack = [account.display_name, account.sg_id, account.mobile, account.associate_rank].filter(Boolean).join(" ").toLowerCase();
    return haystack.includes(search.trim().toLowerCase()) &&
      (rank === "ALL" || account.associate_rank === rank) &&
      (status === "ALL" || account.account_status === status);
  }), [accounts, rank, search, status]);

  const ranks = [...new Set(accounts.map((account) => account.associate_rank).filter((value): value is string => Boolean(value)))];
  const activeCount = accounts.filter((account) => account.account_status === "ACTIVE").length;

  async function changeStatus(account: AccountSummary) {
    setBusyId(account.id);
    setNotice("");
    setError("");
    try {
      await setAccountStatus(account.id, "SUSPENDED");
      setNotice(`${account.display_name} is now suspended.`);
      await load();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Unable to change account status.");
    } finally {
      setBusyId("");
      setSuspendTarget(null);
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-4">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-600"><ol className="flex gap-2"><li><Link href="/" className="font-medium text-primary">Dashboard</Link></li><li>/</li><li>Associates</li><li>/</li><li className="font-semibold text-slate-800">Associate List</li></ol></nav>
      <header className="flex items-center justify-between rounded-xl border border-slate-200 bg-[linear-gradient(100deg,#eef6ff,#dcecff)] px-5 py-4"><div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-lg bg-white text-primary"><Icon name="team" className="h-7 w-7" /></span><div><h1 className="text-2xl font-bold">Associate List</h1><p className="text-sm text-slate-600">Manage registered associates and their hierarchy.</p></div></div><Link href="/associates/new" className="h-11 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white">+ Add Associate</Link></header>
      {notice && <p role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}
      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {[["Total Associates", accounts.length], ["Active Associates", activeCount], ["Registered Accounts", accounts.length]].map(([label, value]) => <div key={String(label)} className="flex min-h-20 items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-primary"><Icon name="team" className="h-5 w-5" /></span><div><p className="text-xs text-slate-500">{label}</p><p className="text-xl font-bold">{value}</p></div></div>)}
      </section>
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-3 border-b border-slate-200 p-4 md:grid-cols-[minmax(220px,1fr)_180px_180px]">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, associate ID, mobile, sponsor ID" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" />
          <select aria-label="Rank filter" value={rank} onChange={(event) => setRank(event.target.value)} className="h-10 rounded-lg border border-slate-300 px-3 text-sm"><option value="ALL">All ranks</option>{ranks.map((value) => <option key={value}>{value}</option>)}</select>
          <select aria-label="Status filter" value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-lg border border-slate-300 px-3 text-sm"><option value="ALL">All statuses</option>{["PENDING_APPROVAL", "INVITED", "ACTIVE", "RESTRICTED", "REJECTED", "SUSPENDED", "DISABLED"].map((value) => <option key={value}>{value}</option>)}</select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-slate-50 text-xs text-slate-600"><tr>{["#", "Associate ID", "Name", "Mobile", "Rank", "Sponsor ID", "Joining Date", "Status", "Actions"].map((head) => <th key={head} className="px-4 py-3">{head}</th>)}</tr></thead><tbody>
            {loading ? <tr><td colSpan={9} className="px-4 py-14 text-center text-slate-500">Loading associates…</td></tr> : visible.map((account, index) => <tr key={account.id} className="border-t border-slate-100 hover:bg-blue-50/40"><td className="px-4 py-3">{index + 1}</td><td className="px-4 py-3 font-semibold">{account.sg_id ?? "—"}</td><td className="px-4 py-3 font-semibold">{account.display_name}</td><td className="px-4 py-3">{account.mobile ?? "—"}</td><td className="px-4 py-3"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold">{account.associate_rank ?? account.office_role ?? "—"}</span></td><td className="px-4 py-3">—</td><td className="px-4 py-3">{new Date(account.created_at).toLocaleDateString("en-IN")}</td><td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-xs font-bold ${account.account_status === "ACTIVE" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>{account.account_status}</span></td><td className="px-4 py-3"><div className="flex gap-1"><Link href={`/admin/associates/${account.id}`} aria-label={`View ${account.display_name}`} className="grid h-9 w-9 place-items-center rounded-lg border border-blue-200 text-primary">👁</Link>{canSuspend && <button type="button" disabled={busyId === account.id || account.account_status === "SUSPENDED"} onClick={() => setSuspendTarget(account)} className="h-9 rounded-lg border border-amber-200 px-2 text-xs font-semibold text-amber-800 disabled:opacity-40" title="Suspend account">Suspend</button>}</div></td></tr>)}
            {!loading && visible.length === 0 && <tr><td colSpan={9} className="px-4 py-14 text-center text-slate-500">No associates match the current filters.</td></tr>}
          </tbody></table>
        </div>
      </section>
      {suspendTarget && <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/45 p-3" role="dialog" aria-modal="true" aria-labelledby="suspend-associate-title"><div className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl"><h2 id="suspend-associate-title" className="text-lg font-bold">Suspend Associate account?</h2><p className="mt-2 text-sm text-slate-600">{suspendTarget.display_name} ({suspendTarget.sg_id ?? "No SG ID"}) will be changed to SUSPENDED.</p><div className="mt-5 flex justify-end gap-3"><button type="button" onClick={() => setSuspendTarget(null)} disabled={busyId === suspendTarget.id} className="h-10 rounded-lg border border-slate-300 px-4 text-sm font-semibold">Cancel</button><button type="button" onClick={() => void changeStatus(suspendTarget)} disabled={busyId === suspendTarget.id} className="h-10 rounded-lg bg-rose-700 px-4 text-sm font-semibold text-white disabled:opacity-50">{busyId === suspendTarget.id ? "Suspending…" : "Suspend"}</button></div></div></div>}
    </div>
  );
}

export function AssociateDetails({ accountId }: { accountId: string }) {
  const [account, setAccount] = useState<AccountDetails | null>(null);
  const [tab, setTab] = useState("Personal Details");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAccountDetails(accountId).then((row) => { if (active) setAccount(row); }).catch((cause) => { if (active) setError(cause instanceof ApiError ? cause.message : "Unable to load associate."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [accountId]);

  return (
    <div className="mx-auto max-w-[1200px] space-y-4">
      <header className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><Link href="/admin/associates" className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-primary">←</Link><div className="grid h-14 w-14 place-items-center rounded-full bg-primary text-lg font-bold text-white">{account?.display_name?.split(" ").map((part) => part[0]).join("").slice(0, 2) || "—"}</div><div className="min-w-0 flex-1"><h1 className="text-xl font-bold">{account?.display_name ?? "Associate Details"}</h1><p className="text-sm text-slate-500">Associate ID: {account?.sg_id ?? "—"} · Rank: {account?.associate_rank ?? "—"}</p></div>{account && <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">{account.account_status}</span>}</header>
      {loading && <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading associate…</p>}
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
      {account && <>
        <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">{["Personal Details", "Associate Info", "Hierarchy", "Activity History"].map((item) => <button key={item} type="button" onClick={() => setTab(item)} className={`h-10 rounded-lg px-4 text-sm font-semibold ${tab === item ? "bg-primary text-white" : "text-slate-700"}`}>{item}</button>)}</div>
        {tab === "Personal Details" ? <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2"><Detail label="Full Name" value={account.display_name} /><Detail label="Mobile Number" value={account.mobile ?? "Not available"} /><Detail label="Address" value="Not exposed by the existing account API" /><Detail label="Email" value="Not exposed by the existing account API" /><Detail label="Date of Birth" value="Not exposed by the existing account API" /><Detail label="ID Proof" value="Sensitive ID proof fields are not available through this API" /></section> : <section className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">{tab === "Hierarchy" ? "Hierarchy data is unavailable in the account-details endpoint." : tab === "Activity History" ? "Activity history is unavailable in the account-details endpoint." : "Associate profile fields beyond the existing account summary are unavailable."}</section>}
      </>}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg bg-slate-50 p-4"><dt className="text-xs font-semibold text-slate-500">{label}</dt><dd className="mt-1 text-sm font-semibold text-slate-900">{value}</dd></div>;
}

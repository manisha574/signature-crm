"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError, createCommissionTarget, createFinancialConfiguration, createFinancialTransaction, evaluateCommissionTarget, getCommissionTargets, getFinancialConfigurations, getFinancialTransactions, setFinancialConfigurationStatus, type CommissionTarget, type CommissionTargetEvaluation, type FinancialConfiguration, type FinancialTransaction } from "@/app/lib/api";
import { Icon } from "@/app/components/icons";
import { demoCommissionRecords, demoConfigurationVersions, demoTargets } from "@/app/lib/commission-demo-data";
import { commissionDataSourceError, resolveCommissionDataSource, type CommissionDataSource } from "@/app/lib/commission-data-source";
import CommissionDataSourceBadge from "./CommissionDataSourceBadge";

const tabs = ["Direct Commission", "Leadership Commission", "Promotion Rules", "Sales Incentive", "Eligibility & Payout Policy", "Change History"] as const;
type PolicyTab = (typeof tabs)[number];
type JsonRecord = Record<string, unknown>;

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function asRecord(value: unknown): JsonRecord | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as JsonRecord : null;
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "Not configured";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return String(value);
  return JSON.stringify(value);
}

function dateLabel(value: string | null | undefined): string {
  if (!value) return "Not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not set" : new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function PolicyTable({ rows, emptyMessage, rate = false }: { rows: JsonRecord | null; emptyMessage: string; rate?: boolean }) {
  const entries = Object.entries(rows ?? {});
  if (!entries.length) return <EmptyPolicyState>{emptyMessage}</EmptyPolicyState>;
  return <div className="overflow-x-auto rounded-xl border border-slate-200"><table className="w-full min-w-[420px] border-collapse text-left text-sm"><thead><tr className="bg-blue-50 text-xs font-bold text-slate-900"><th scope="col" className="px-4 py-3">Rank (Role)</th><th scope="col" className="px-4 py-3">Role Code</th><th scope="col" className="px-4 py-3">{rate ? "Commission Rate" : "Configured Value"}</th></tr></thead><tbody className="divide-y divide-slate-100">{entries.map(([code, value]) => <tr key={code}><td className="px-4 py-3">{roleName(code)}</td><td className="px-4 py-3 font-semibold text-primary">{code}</td><td className="px-4 py-3 font-bold text-slate-900">{value === null ? "Pending policy approval" : `${displayValue(value)}${rate && !String(value).includes("%") ? "%" : ""}`}</td></tr>)}</tbody></table></div>;
}

function roleName(code: string) {
  const labels: Record<string, string> = { PA: "Property Associate", SPA: "Senior Property Advisor", TM: "Team Manager", AGM: "Assistant General Manager", BM: "Branch Manager", RBM: "Regional Branch Manager", ZBM: "Zonal Branch Manager", EBP: "Executive Business Partner", CBP: "Corporate Business Partner" };
  return labels[code] ?? code;
}

function EmptyPolicyState({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center"><h3 className="font-semibold text-slate-900">Policy details unavailable</h3><p className="mx-auto mt-1 max-w-2xl text-sm leading-6 text-slate-600">{children}</p></div>;
}

function ConfigSummary({ configuration }: { configuration: FinancialConfiguration | null }) {
  const data = configuration?.configuration ?? {};
  const reviewPeriod = data.reviewPeriod;
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
    <article className="rounded-xl border border-green-100 bg-green-50 p-4"><p className="text-xs font-medium text-slate-600">Active Commission Policy</p><p className="mt-1 font-bold text-slate-900">{configuration ? `${configuration.version}${configuration.status === "ACTIVE" ? "" : ` (${configuration.status})`}` : "No active policy"}</p></article>
    <article className="rounded-xl border border-blue-100 bg-blue-50 p-4"><p className="text-xs font-medium text-slate-600">Effective From</p><p className="mt-1 font-bold text-slate-900">{dateLabel(configuration?.effective_from)}</p></article>
    <article className="rounded-xl border border-amber-100 bg-amber-50 p-4"><p className="text-xs font-medium text-slate-600">Review Period</p><p className="mt-1 font-bold text-slate-900">{displayValue(reviewPeriod)}</p></article>
    <article className="rounded-xl border border-violet-100 bg-violet-50 p-4"><p className="text-xs font-medium text-slate-600">Last Updated By</p><p className="mt-1 font-bold text-slate-900">{configuration?.activated_at ? "Super Admin" : "Not recorded"}</p></article>
  </div>;
}

function tabPanel(activeTab: PolicyTab, policy: FinancialConfiguration | null, configurations: FinancialConfiguration[], targetPanel: React.ReactNode) {
  const config = policy?.configuration ?? {};
  if (activeTab === "Direct Commission") {
    return <><PanelTitle title="Direct Commission Structure" description="Commission rates are read from the active financial configuration." /><PolicyTable rows={asRecord(config.directRates)} rate emptyMessage="No direct commission rates are configured in the active policy." /></>;
  }
  if (activeTab === "Leadership Commission") {
    return <><PanelTitle title="Leadership Commission Structure" description="Additional commission by eligible upline role, as configured by policy." /><PolicyTable rows={asRecord(config.leadershipRates)} rate emptyMessage="No leadership commission rates are configured in the active policy." /></>;
  }
  if (activeTab === "Promotion Rules") {
    const rules = asRecord(config.promotionRules) ?? asRecord(config.promotionCriteria);
    return <><PanelTitle title="Promotion Rules" description="Criteria are shown only when present in the selected policy version." /><PolicyTable rows={rules} emptyMessage="Promotion criteria and review periods are not included in the available configuration data." /></>;
  }
  if (activeTab === "Sales Incentive") {
    const incentive = asRecord(config.salesIncentive) ?? asRecord(config.incentive);
    return <><PanelTitle title="Individual Sales Incentive" description="Policy values are shown from the selected configuration. Target assignments use the documented incentive endpoints." />{incentive ? <PolicyTable rows={incentive} emptyMessage="No incentive details are configured." /> : <EmptyPolicyState>The selected configuration contains no sales incentive policy. No example rates or incentive values are assumed.</EmptyPolicyState>}{targetPanel}</>;
  }
  if (activeTab === "Eligibility & Payout Policy") {
    return <><PanelTitle title="Commission Eligibility & Payout Policy" description="Rules documented in the existing financial API specification." /><div className="space-y-3">{[
      "Commission calculations require an approved booking, verified payment, final agreed price and active configuration.",
      "Commission is calculated against eligible verified payment received; the final agreed selling price is retained as a separate snapshot.",
      "All active upline relationships must resolve to active accounts; inactive-upline handling remains blocked pending policy approval.",
      "Super Admin generates and verifies or rejects commission calculations. Admin may verify or reject generated statements; Super Admin approves verified statements.",
      "Payout batches select approved/payable entitlements. A batch is marked paid only after every item is fully settled.",
    ].map((rule) => <div key={rule} className="flex items-start gap-3 rounded-lg border border-green-100 bg-green-50/60 p-3 text-sm leading-6 text-slate-800"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-600 text-xs font-bold text-white">✓</span><span>{rule}</span></div>)}<div className="rounded-xl border border-slate-200 p-4"><h3 className="font-semibold text-slate-900">Payout Workflow</h3><div className="mt-3 flex flex-wrap items-center gap-2">{[["Generated", "bg-blue-100 text-blue-800"], ["Verified", "bg-sky-100 text-sky-800"], ["Approved", "bg-green-100 text-green-800"], ["Payable", "bg-amber-100 text-amber-800"], ["Paid", "bg-emerald-100 text-emerald-800"]].map(([label, style], index) => <span key={label} className="contents"><span className={`rounded-lg px-3 py-2 text-xs font-bold ${style}`}>{label}</span>{index < 4 && <span aria-hidden="true" className="text-slate-400">→</span>}</span>)}</div><p className="mt-2 text-xs text-slate-600">This shows documented lifecycle stages. No current transaction status is available on this page.</p></div></div></>;
  }
  return <><PanelTitle title="Policy Change History" description="Saved policy versions and lifecycle dates from the financial configuration service." /><HistoryTable configurations={configurations} /></>;
}

function HistoryTable({ configurations }: { configurations: FinancialConfiguration[] }) {
  if (!configurations.length) return <EmptyPolicyState>No saved financial configuration versions were returned.</EmptyPolicyState>;
  return <div className="overflow-x-auto rounded-xl border border-slate-200"><table className="w-full min-w-[620px] border-collapse text-left text-sm"><thead><tr className="bg-blue-50 text-xs font-bold"><th scope="col" className="px-4 py-3">Version</th><th scope="col" className="px-4 py-3">Status</th><th scope="col" className="px-4 py-3">Created</th><th scope="col" className="px-4 py-3">Activated</th><th scope="col" className="px-4 py-3">Updated By</th></tr></thead><tbody className="divide-y divide-slate-100">{configurations.map((item) => <tr key={item.id}><td className="px-4 py-3 font-semibold">{item.version}</td><td className="px-4 py-3">{item.status}</td><td className="px-4 py-3">{dateLabel(item.created_at)}</td><td className="px-4 py-3">{dateLabel(item.activated_at)}</td><td className="px-4 py-3">{item.activated_at ? "Super Admin" : "Not available"}</td></tr>)}</tbody></table></div>;
}

function PanelTitle({ title, description }: { title: string; description: string }) {
  return <div className="mb-4"><h2 className="text-lg font-bold text-slate-900">{title}</h2><p className="mt-1 text-sm text-slate-600">{description}</p></div>;
}

function CommissionExample({ policy, demoMode }: { policy: FinancialConfiguration | null; demoMode: boolean }) {
  const rates = asRecord(policy?.configuration.directRates);
  const hasRates = rates && Object.keys(rates).length > 0;
  const example = demoMode ? demoCommissionRecords[0] : null;
  return <section className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm"><div className="flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 font-bold text-slate-900"><Icon name="sales" className="h-5 w-5 text-primary" />Commission Example</h2>{demoMode && <CommissionDataSourceBadge source="demo" />}</div><p className="mt-2 text-sm leading-6 text-slate-600">{example ? "Illustrative calculation based on a demo commission record." : hasRates ? "The documented APIs do not provide a commission preview from this page. Displayed rates remain sourced from the selected configuration." : "Commission example unavailable until a policy with configured rates exists."}</p><dl className="mt-3 space-y-2 text-sm">{[["Sale Value", example ? money.format(example.saleValue) : "—"], ["Direct Commission", example ? money.format(example.directCommission) : "—"], ["Leadership Commission", example ? money.format(example.leadershipCommission) : "—"], ["Total Commission", example ? money.format(example.commission) : "—"]].map(([label, amount]) => <div key={label} className="flex justify-between border-b border-slate-100 pb-2"><dt>{label}</dt><dd className="font-semibold text-slate-900">{amount}</dd></div>)}</dl></section>;
}

function messageForError(error: unknown, fallback: string) {
  return error instanceof ApiError || error instanceof Error ? error.message : fallback;
}

function DemoDataBadge() { return <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-900">Demo Data</span>; }

function addMonthsDate(date: string, months: number) {
  const value = new Date(`${date}T00:00:00.000Z`);
  value.setUTCMonth(value.getUTCMonth() + months);
  return value.toISOString().slice(0, 10);
}

type TargetEntry = { target: CommissionTarget; evaluation?: CommissionTargetEvaluation; source: "api" | "demo" };
const demoTargetEntries: TargetEntry[] = demoTargets.map((item) => ({ source: "demo", target: { id: item.id, associate_account_id: item.associateId, project_key: "ALL_PROJECTS", minimum_booking_amount_paise: "0", period_start: item.periodStart, period_end: item.periodEnd, target_plot_count: item.targetPlotCount, incentive_amount_paise: String(item.incentivePerPlot * 100), status: item.status, created_at: `${item.periodStart}T00:00:00.000Z` } }));

function TargetAssignments({ canCreate, canEvaluate }: { canCreate: boolean; canEvaluate: boolean }) {
  const [associateAccountId, setAssociateAccountId] = useState("");
  const [periodStart, setPeriodStart] = useState("");
  const [periodEnd, setPeriodEnd] = useState("");
  const [targetPlotCount, setTargetPlotCount] = useState("");
  const [targetData, setTargetData] = useState<CommissionDataSource<TargetEntry>>(
    canCreate
      ? { status: "loading" }
      : { status: "ready", source: "demo", records: demoTargetEntries },
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const updateStart = (value: string) => {
    setPeriodStart(value);
    if (value) setPeriodEnd(addMonthsDate(value, 6));
    else setPeriodEnd("");
  };

  const loadTargets = useCallback(async () => {
    if (!canCreate) {
      setTargetData({ status: "ready", source: "demo", records: demoTargetEntries });
      return;
    }
    setTargetData({ status: "loading" });
    try {
      const items = await getCommissionTargets();
      const entries = items.map((target) => ({ target, source: "api" as const }));
      const source = resolveCommissionDataSource<TargetEntry>(entries, demoTargetEntries);
      setTargetData(source);
    } catch (reason) {
      setTargetData(commissionDataSourceError(reason, "Unable to load target assignments."));
    }
  }, [canCreate]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => { if (active) void loadTargets(); });
    return () => { active = false; };
  }, [loadTargets]);

  const targets = targetData.status === "ready" ? targetData.records : [];

  const createTarget = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      const target = await createCommissionTarget({ associateAccountId: associateAccountId.trim(), periodStart, periodEnd, targetPlotCount: Number(targetPlotCount) });
      setTargetData((current) => ({ status: "ready", source: "live", records: [{ target, source: "api" }, ...(current.status === "ready" && current.source === "live" ? current.records : [])] }));
      setAssociateAccountId(""); setPeriodStart(""); setPeriodEnd(""); setTargetPlotCount("");
      setNotice("Target assignment created. The API response is available to evaluate in this session.");
    } catch (reason) {
      setError(messageForError(reason, "Unable to create the target assignment."));
    } finally { setBusy(false); }
  };

  const evaluate = async (id: string) => {
    setBusy(true); setError(""); setNotice("");
    try {
      const evaluation = await evaluateCommissionTarget(id);
      setTargetData((current) => current.status === "ready" && current.source === "live"
        ? { ...current, records: current.records.map((item) => item.target.id === id ? { ...item, target: evaluation.target, evaluation } : item) }
        : current);
      setNotice("Evaluation completed. Its incentive remains pending policy approval and is not payable.");
    } catch (reason) {
      setError(messageForError(reason, "Unable to evaluate the target."));
    } finally { setBusy(false); }
  };

  return <section className="mt-5 rounded-xl border border-blue-100 bg-blue-50/50 p-4">
    <h3 className="font-bold text-slate-900">Six-month target assignments</h3>
    <p className="mt-1 text-sm leading-6 text-slate-600">Create assignments and evaluate eligible verified bookings. Evaluations remain pending policy approval and cannot be treated as payable incentives.</p>
    {targetData.status === "ready" && <div className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 text-xs"><CommissionDataSourceBadge source={targetData.source} /><span>{targetData.source === "demo" ? "Assignments are illustrative and have not been saved." : "Target assignments were returned by the incentive target endpoint."}</span></div>}
    {targetData.status === "loading" && <p role="status" className="mt-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">Loading target assignments…</p>}
    {targetData.status === "error" && <div role="alert" className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"><span>{targetData.message}</span><button type="button" onClick={() => void loadTargets()} className="rounded border border-rose-300 bg-white px-3 py-1.5 font-semibold">Retry</button></div>}
    {targetData.status === "ready" && targetData.source === "demo" && <p role="status" className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">{canCreate ? "No target assignments were returned; illustrative values are shown." : "The current role cannot read target assignments using the existing endpoint, so illustrative values are shown."}</p>}
    {!canCreate && <p role="status" className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Target creation is restricted to Super Admin by the current API permissions.</p>}
    {canCreate && <form onSubmit={createTarget} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
      <label className="text-xs font-semibold text-slate-700 sm:col-span-2 xl:col-span-2">Associate Account ID<input required value={associateAccountId} onChange={(event) => setAssociateAccountId(event.target.value)} placeholder="Associate account UUID" className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal" /></label>
      <label className="text-xs font-semibold text-slate-700">Period start<input required type="date" value={periodStart} onChange={(event) => updateStart(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal" /></label>
      <label className="text-xs font-semibold text-slate-700">Period end<input required type="date" value={periodEnd} onChange={(event) => setPeriodEnd(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal" /></label>
      <label className="text-xs font-semibold text-slate-700">Target plots<input required min="1" step="1" type="number" value={targetPlotCount} onChange={(event) => setTargetPlotCount(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal" /></label>
      <div className="sm:col-span-2 xl:col-span-5"><button disabled={busy} type="submit" className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{busy ? "Saving…" : "Create Target Assignment"}</button></div>
    </form>}
    {error && <p role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
    {notice && <p role="status" className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-900">{notice}</p>}
    <div className="mt-4 rounded-lg border border-slate-200 bg-white">
      <h4 className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">Created during this session</h4>
      {targetData.status === "error" || targetData.status === "loading" ? <p className="px-4 py-6 text-center text-sm text-slate-500">Target rows are unavailable until the API request completes.</p> : !targets.length ? <p className="px-4 py-6 text-center text-sm text-slate-500">No target assignments are available.</p> : <ul className="divide-y divide-slate-100">{targets.map(({ target, evaluation, source }) => <li key={target.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"><span><strong>{target.target_plot_count} plots</strong> · {dateLabel(target.period_start)} – {dateLabel(target.period_end)} · {source === "demo" ? "Illustrative target" : evaluation ? `${evaluation.eligiblePlotCount} eligible plots${evaluation.achieved ? " · Target achieved" : " · Target not achieved"} · Pending policy` : target.status}</span>{canEvaluate && source === "api" && !evaluation && <button type="button" disabled={busy} onClick={() => void evaluate(target.id)} className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-primary hover:bg-blue-50 disabled:opacity-60">Evaluate</button>}</li>)}</ul>}
    </div>
    <p className="mt-3 text-xs leading-5 text-slate-500">Target list, creation and evaluation use the existing incentive target endpoints when authorized. Demo rows are display-only; no mock target is submitted to the backend.</p>
  </section>;
}

function FinancialTransactionsPanel({ canView, canCreate }: { canView: boolean; canCreate: boolean }) {
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [loading, setLoading] = useState(canView);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [transactionType, setTransactionType] = useState<FinancialTransaction["transaction_type"]>("PAYMENT");
  const [amountPaise, setAmountPaise] = useState("");
  const [sourceReference, setSourceReference] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState("");

  const load = useCallback(async () => {
    if (!canView) return;
    setLoading(true);
    setError("");
    try { setTransactions(await getFinancialTransactions()); }
    catch (reason) { setError(messageForError(reason, "Unable to load financial transactions.")); }
    finally { setLoading(false); }
  }, [canView]);

  useEffect(() => {
    let active = true;
    if (canView) void Promise.resolve().then(() => { if (active) void load(); });
    return () => { active = false; };
  }, [canView, load]);

  const submitCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^\d+$/.test(amountPaise) || !sourceReference.trim() || !idempotencyKey.trim()) {
      setError("Enter an integer paise amount, source reference, and idempotency key.");
      return;
    }
    setBusy(true); setError(""); setNotice("");
    try {
      await createFinancialTransaction({ transactionType, amountPaise, sourceReference: sourceReference.trim() }, idempotencyKey.trim());
      setNotice("Transaction reference created and added to the latest API results.");
      setAmountPaise(""); setSourceReference(""); setIdempotencyKey(""); setShowForm(false);
      await load();
    } catch (reason) { setError(messageForError(reason, "Unable to create the transaction reference.")); }
    finally { setBusy(false); }
  };

  return <section className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between gap-3"><div><h2 className="text-sm font-semibold text-slate-900">Financial Transactions</h2><p className="mt-1 text-xs leading-5 text-slate-600">Foundation references returned by the financial transaction API.</p></div>{canCreate && <button type="button" onClick={() => setShowForm((value) => !value)} className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white">{showForm ? "Close" : "New Reference"}</button>}</div>
    {!canView && <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">Financial transaction listing requires <code>financial_transactions.view</code>. This role cannot view these records.</p>}
    {canView && <div className="mt-3 flex items-center justify-between gap-2"><span className="text-xs text-slate-500">Newest 100 · status is <strong>RECORDED</strong> until separately verified</span><button type="button" onClick={() => void load()} disabled={loading} className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-semibold text-primary disabled:opacity-50">Refresh</button></div>}
    {error && <p role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{error}</p>}
    {notice && <p role="status" className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-900">{notice}</p>}
    {showForm && canCreate && <form onSubmit={submitCreate} className="mt-3 grid gap-3 rounded-lg border border-blue-100 bg-blue-50/50 p-3">
      <label className="text-xs font-semibold text-slate-700">Transaction type<select value={transactionType} onChange={(event) => setTransactionType(event.target.value as FinancialTransaction["transaction_type"])} className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal">{["PAYMENT","COMMISSION","PAYOUT","REFUND","ADJUSTMENT","REVERSAL","INVESTMENT"].map((value) => <option key={value}>{value}</option>)}</select></label>
      <label className="text-xs font-semibold text-slate-700">Amount in paise<input required inputMode="numeric" pattern="[0-9]+" value={amountPaise} onChange={(event) => setAmountPaise(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal" /></label>
      <label className="text-xs font-semibold text-slate-700">Source reference<input required maxLength={160} value={sourceReference} onChange={(event) => setSourceReference(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal" /></label>
      <label className="text-xs font-semibold text-slate-700">Idempotency key<input required minLength={16} maxLength={128} value={idempotencyKey} onChange={(event) => setIdempotencyKey(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal" /></label>
      <button type="submit" disabled={busy} className="rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50">{busy ? "Creating…" : "Create Foundation Reference"}</button>
    </form>}
    {canView && <div className="mt-3 overflow-x-auto">{loading ? <p role="status" className="py-6 text-center text-xs text-slate-500">Loading transactions…</p> : !transactions.length ? <p className="py-6 text-center text-xs text-slate-500">No financial transactions were returned.</p> : <table className="w-full min-w-[620px] text-left text-xs"><thead><tr className="bg-slate-50"><th className="px-3 py-2">Reference</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Amount</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Recorded</th></tr></thead><tbody className="divide-y divide-slate-100">{transactions.map((item) => <tr key={item.id}><td className="px-3 py-2 font-semibold">{item.source_reference}</td><td className="px-3 py-2">{item.transaction_type}</td><td className="px-3 py-2">₹ {(item.amount_paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td><td className="px-3 py-2">{item.status}</td><td className="px-3 py-2">{dateLabel(item.created_at)}</td></tr>)}</tbody></table>}</div>}
  </section>;
}

export default function CommissionRulesPage({ canManagePolicy, canCreateTargets, canEvaluateTargets, canViewTransactions = false, canCreateTransactions = false }: { canManagePolicy: boolean; canCreateTargets: boolean; canEvaluateTargets: boolean; canViewTransactions?: boolean; canCreateTransactions?: boolean }) {
  const [activeTab, setActiveTab] = useState<PolicyTab>(tabs[0]);
  const [configurations, setConfigurations] = useState<FinancialConfiguration[] | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [fallbackMessage, setFallbackMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedPolicyId, setSelectedPolicyId] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [version, setVersion] = useState("");
  const [effectiveFrom, setEffectiveFrom] = useState("");
  const [effectiveTo, setEffectiveTo] = useState("");
  const [configurationJson, setConfigurationJson] = useState("{}");
  const [showDraftForm, setShowDraftForm] = useState(false);
  const setDemoConfigurationsForEmpty = useCallback((message: string) => {
    const examples = demoConfigurationVersions.map((item) => ({ ...item, configuration: { ...item.configuration } }));
    setConfigurations(examples); setDemoMode(true); setFallbackMessage(message); setError("");
    const selected = examples.find((item) => item.status === "ACTIVE") ?? examples[0];
    setSelectedPolicyId(selected?.id ?? ""); setConfigurationJson(JSON.stringify(selected?.configuration ?? {}, null, 2));
  }, []);
  const refreshConfigurations = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const items = await getFinancialConfigurations();
      const source = resolveCommissionDataSource(items, demoConfigurationVersions);
      if (source.source === "demo") { setDemoConfigurationsForEmpty("No saved policy versions were returned. Illustrative policy data is shown."); return; }
      setConfigurations(items); setDemoMode(false); setFallbackMessage(""); setError("");
      const selected = items.find((item) => item.status === "ACTIVE") ?? items[0];
      setSelectedPolicyId(selected?.id ?? ""); if (selected) setConfigurationJson(JSON.stringify(selected.configuration ?? {}, null, 2));
    } catch (reason) {
      const failure: CommissionDataSource<FinancialConfiguration> = commissionDataSourceError(reason, "Unable to load financial configurations.");
      setConfigurations(null); setDemoMode(false); setFallbackMessage(""); setError(failure.status === "error" ? failure.message : "Unable to load financial configurations.");
    } finally { setLoading(false); }
  }, [setDemoConfigurationsForEmpty]);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => { if (active) void refreshConfigurations(); });
    return () => { active = false; };
  }, [refreshConfigurations]);
  const activePolicy = useMemo(() => configurations?.find((item) => item.status === "ACTIVE") ?? null, [configurations]);
  const policy = useMemo(() => configurations?.find((item) => item.id === selectedPolicyId) ?? activePolicy ?? configurations?.[0] ?? null, [configurations, selectedPolicyId, activePolicy]);

  const createDraft = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setSaving(true); setActionError(""); setActionNotice("");
    try {
      if (demoMode) throw new Error("Demo configuration is read-only. Refresh and load a saved policy before creating a draft.");
      let parsedConfig: unknown;
      try { parsedConfig = JSON.parse(configurationJson); } catch { throw new Error("Configuration must be valid JSON."); }
      if (typeof parsedConfig !== "object" || parsedConfig === null || Array.isArray(parsedConfig)) throw new Error("Configuration must be a JSON object.");
      const created = await createFinancialConfiguration({ version: version.trim(), effectiveFrom: new Date(effectiveFrom).toISOString(), ...(effectiveTo ? { effectiveTo: new Date(effectiveTo).toISOString() } : {}), configuration: parsedConfig as Record<string, unknown> });
      setActionNotice(`Draft version ${created.version} created. Existing versions were not changed.`);
      setVersion(""); setEffectiveFrom(""); setEffectiveTo(""); setShowDraftForm(false);
      await refreshConfigurations(); setSelectedPolicyId(created.id); setConfigurationJson(JSON.stringify(created.configuration ?? {}, null, 2));
    } catch (reason) { setActionError(messageForError(reason, "Unable to create a draft policy version.")); }
    finally { setSaving(false); }
  };
  const changeStatus = async (item: FinancialConfiguration, status: "ACTIVE" | "RETIRED") => {
    setSaving(true); setActionError(""); setActionNotice("");
    try { if (demoMode) throw new Error("Demo configuration is read-only. Refresh and load a saved policy before changing status."); await setFinancialConfigurationStatus(item.id, status); setActionNotice(`${item.version} is now ${status.toLowerCase()}.`); await refreshConfigurations(); }
    catch (reason) { setActionError(messageForError(reason, "Unable to update the policy status.")); }
    finally { setSaving(false); }
  };

  return <div className="space-y-4">
    {demoMode && <div className="flex justify-end"><DemoDataBadge /></div>}
    <div className="flex items-center justify-between gap-3"><h2 className="font-bold text-slate-900">Commission Policy</h2>{configurations && <CommissionDataSourceBadge source={demoMode ? "demo" : "live"} />}</div>
    <nav role="tablist" aria-label="Commission rule sections" className="flex min-w-0 overflow-x-auto rounded-xl border border-blue-100 bg-white shadow-sm">{tabs.map((tab) => <button key={tab} id={`commission-tab-${tabs.indexOf(tab)}`} type="button" role="tab" aria-selected={tab === activeTab} aria-controls="commission-rules-panel" onClick={() => setActiveTab(tab)} className={`shrink-0 border-b-2 px-4 py-3 text-xs font-semibold sm:text-sm ${tab === activeTab ? "border-primary text-primary" : "border-transparent text-slate-600 hover:text-slate-900"}`}>{tab}</button>)}</nav>
    {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
    {fallbackMessage && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">{fallbackMessage} Displayed rates and versions are illustrative, not production policy.</p>}
    {loading && !configurations && <p role="status" className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">Loading financial policy…</p>}
    {error && <button type="button" onClick={() => void refreshConfigurations()} className="rounded-lg border border-rose-300 bg-white px-3 py-2 text-sm font-semibold text-rose-800">Retry loading policy</button>}
    {configurations && <>
      <ConfigSummary configuration={activePolicy} />
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-white p-4 shadow-sm">
        <label className="text-sm font-semibold text-slate-800">Configuration version<select value={policy?.id ?? ""} onChange={(event) => { const selected = configurations.find((item) => item.id === event.target.value); setSelectedPolicyId(event.target.value); setConfigurationJson(JSON.stringify(selected?.configuration ?? {}, null, 2)); }} className="ml-2 h-10 max-w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal">{configurations.length ? configurations.map((item) => <option key={item.id} value={item.id}>{item.version} · {item.status}</option>) : <option value="">No versions yet</option>}</select></label>
        <span className="text-xs text-slate-600">Active version: <strong>{activePolicy?.version ?? "None"}</strong></span>
        <button type="button" disabled={saving || loading} onClick={() => void refreshConfigurations()} className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-primary hover:bg-blue-50 disabled:opacity-60">Refresh</button>
      </div>
      {actionError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{actionError}</p>}
      {actionNotice && <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-900">{actionNotice}</p>}
      <div className="grid min-w-0 grid-cols-1 gap-4 2xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,.8fr)]">
        <section id="commission-rules-panel" role="tabpanel" aria-labelledby={`commission-tab-${tabs.indexOf(activeTab)}`} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">{!policy ? <EmptyPolicyState>No configuration versions are available. A Super Admin can create a draft version using the controls alongside this panel.</EmptyPolicyState> : tabPanel(activeTab, policy, configurations, <TargetAssignments canCreate={canCreateTargets} canEvaluate={canEvaluateTargets} />)}</section>
        <div className="space-y-4">
          <CommissionExample policy={policy} demoMode={demoMode} />
          <FinancialTransactionsPanel canView={canViewTransactions} canCreate={canCreateTransactions} />
          <section className="rounded-xl border border-blue-100 bg-blue-50 p-4">
            <div className="flex items-center justify-between gap-3"><div><h2 className="text-sm font-semibold text-slate-900">Configuration version management</h2><p className="mt-1 text-xs leading-5 text-slate-600">Create a new draft from the selected version. Saved historical versions are never overwritten.</p></div>{canManagePolicy && !demoMode && <button type="button" onClick={() => setShowDraftForm((show) => !show)} className="shrink-0 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700">{showDraftForm ? "Close" : "New Draft"}</button>}</div>
            {!canManagePolicy && <p className="mt-3 rounded-lg border border-blue-100 bg-white p-3 text-xs leading-5 text-slate-600">Only Super Admin can create, activate, or retire financial configuration versions. This Admin view is read-only.</p>}
            {showDraftForm && canManagePolicy && <form onSubmit={createDraft} className="mt-4 space-y-3 rounded-lg border border-blue-100 bg-white p-3">
              <label className="block text-xs font-semibold text-slate-700">New version name<input required maxLength={64} value={version} onChange={(event) => setVersion(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal" /></label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="text-xs font-semibold text-slate-700">Effective from<input required type="datetime-local" value={effectiveFrom} onChange={(event) => setEffectiveFrom(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-2 text-sm font-normal" /></label><label className="text-xs font-semibold text-slate-700">Effective to (optional)<input type="datetime-local" value={effectiveTo} onChange={(event) => setEffectiveTo(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-2 text-sm font-normal" /></label></div>
              <label className="block text-xs font-semibold text-slate-700">Configuration JSON<textarea required rows={10} value={configurationJson} onChange={(event) => setConfigurationJson(event.target.value)} spellCheck={false} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs font-normal" /></label>
              <p className="text-xs leading-5 text-slate-500">The editor starts with the selected version’s configuration. Review directRates and leadershipRates before saving; no rates are generated by this form.</p>
              <button disabled={saving} type="submit" className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{saving ? "Saving…" : "Create Draft Version"}</button>
            </form>}
            {canManagePolicy && <div className="mt-4 space-y-2">{configurations.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-100 bg-white px-3 py-2 text-xs"><button type="button" onClick={() => setSelectedPolicyId(item.id)} className="text-left"><span className="font-semibold text-slate-900">{item.version}</span><span className="ml-2 rounded-full bg-slate-100 px-2 py-1 text-slate-700">{item.status}</span></button><div className="flex gap-2">{item.status === "DRAFT" && <button type="button" disabled={saving || demoMode} onClick={() => void changeStatus(item, "ACTIVE")} className="rounded border border-green-200 px-2 py-1 font-semibold text-green-800 disabled:opacity-50">Activate</button>}{(item.status === "DRAFT" || item.status === "ACTIVE") && <button type="button" disabled={saving || demoMode} onClick={() => void changeStatus(item, "RETIRED")} className="rounded border border-slate-300 px-2 py-1 font-semibold text-slate-700 disabled:opacity-50">Retire</button>}</div></div>)}</div>}
          </section>
        </div>
      </div>
    </>}
  </div>;
}

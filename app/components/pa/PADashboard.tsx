import Link from "next/link";
import Image from "next/image";
import type { DashboardConfig } from "../../lib/dashboards/types";
import { Icon } from "../icons";
import SectionCard from "../SectionCard";
import StatCard from "../StatCard";

const actions = [
  { title: "Add Customer", hint: "Customer details, project & plot information", icon: "userPlus" as const, href: "/customers", tint: "bg-blue-50 text-blue-700" },
  { title: "Add Investor", hint: "Register a new investor", icon: "layers" as const, href: "/investors", tint: "bg-violet-50 text-violet-700" },
  { title: "My Bookings", hint: "View all customer bookings", icon: "bookings" as const, href: "/bookings", tint: "bg-green-50 text-green-700" },
  { title: "My Commission", hint: "View commission details", icon: "sales" as const, href: "/commission", tint: "bg-amber-50 text-amber-700" },
];

export default function PADashboard({ config }: { config: DashboardConfig }) {
  const stats = [
    { label: "Customers Added", value: 3, icon: "customers" as const, tone: "customer" as const },
    { label: "Investors Added", value: 1, icon: "investors" as const, tone: "investor" as const },
    { label: "Total Bookings", value: 4, icon: "bookings" as const, tone: "amber" as const },
    { label: "Eligible Commission", value: 132000, icon: "sales" as const, tone: "team" as const, formatAsCurrency: true },
  ];

  return <div className="space-y-5">
    <section className="relative isolate flex min-h-36 items-center overflow-hidden rounded-card bg-slate-900 px-6 py-6 text-white sm:min-h-40 sm:px-9" aria-label="Associate welcome">
      <Image src="/login-residence.png" alt="Contemporary Signature residential community" fill priority sizes="(max-width: 1024px) 100vw, 80vw" className="absolute inset-0 -z-20 object-cover object-center" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-blue-950/95 via-blue-900/75 to-blue-900/5" />
      <div className="max-w-2xl">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Hello, {config.user.name} <span aria-hidden="true">👋</span></h1>
        <p className="mt-1 text-lg font-semibold">Property Associate (PA)</p>
        <p className="mt-1 text-sm text-blue-50 sm:text-base">Here’s your performance, targets and team overview.</p>
      </div>
    </section>

    <section aria-label="Dashboard summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => <StatCard key={stat.label} stat={stat} compact />)}
    </section>

    <section className="grid min-w-0 gap-5 lg:grid-cols-[0.95fr_1.2fr]">
      <SectionCard title="My Target — PA to SPA" icon="targets">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="text-lg font-bold text-slate-950">10 Eligible Sales in 6 Months</p>
          <span className="rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-slate-700"><span className="flex items-center gap-2"><Icon name="bookings" className="h-4 w-4 text-primary" />Review Period</span><span className="mt-1 block">01 Oct 2026 – 31 Mar 2027</span></span>
        </div>
        <div className="mt-5 flex items-center gap-3"><div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200"><div className="h-full w-[40%] rounded-full bg-primary" /></div><strong className="text-xl">40%</strong></div>
        <div className="mt-4 grid grid-cols-3 divide-x divide-blue-200 rounded-xl bg-blue-50 px-2 py-3 text-center"><div><p className="text-xs text-slate-600">Achieved</p><strong className="text-xl">4</strong></div><div><p className="text-xs text-slate-600">Remaining</p><strong className="text-xl">6</strong></div><div><p className="text-xs text-slate-600">Target</p><strong className="text-xl">10</strong></div></div>
        <p className="mt-3 flex items-center gap-2 text-sm font-medium text-slate-800"><Icon name="award" className="h-5 w-5 text-amber-500" />Complete 10 eligible sales to become SPA.</p>
      </SectionCard>

      <SectionCard title="My Team Overview" icon="hierarchy">
        <div className="grid gap-3 sm:grid-cols-[1.4fr_0.8fr]">
          <div className="space-y-2">
            <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-3"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-lg font-bold text-primary">R</span><div className="min-w-0"><strong className="block truncate">SPA Ravi Kumar</strong><span className="text-xs text-slate-600">Senior Property Advisor (SPA)</span></div><span className="ml-auto rounded-full bg-primary px-2 py-1 text-[11px] font-bold text-white">Your Upline</span></div>
            <div className="mx-auto h-4 w-px bg-primary" aria-hidden="true" />
            <div className="flex items-center gap-3 rounded-xl bg-green-50 p-3"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-lg font-bold text-green-700">U</span><div className="min-w-0"><strong className="block truncate">{config.user.name}</strong><span className="text-xs text-slate-600">Property Associate (PA)</span></div><span className="ml-auto rounded-full bg-green-600 px-2 py-1 text-[11px] font-bold text-white">You</span></div>
          </div>
          <div className="space-y-2 border-t pt-2 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0"><Link href="/customers" className="flex items-center justify-between rounded-xl bg-green-50 p-3"><span className="flex items-center gap-2"><Icon name="customers" className="h-6 w-6 text-green-700" />Customers</span><strong>3</strong></Link><Link href="/investors" className="flex items-center justify-between rounded-xl bg-violet-50 p-3"><span className="flex items-center gap-2"><Icon name="investors" className="h-6 w-6 text-violet-700" />Investors</span><strong>1</strong></Link></div>
        </div>
      </SectionCard>
    </section>

    <section className="grid min-w-0 gap-5 lg:grid-cols-2">
      <SectionCard title="Recent Activities" icon="activity">
        <ul className="divide-y divide-slate-100">{([
          ["bookings", "Booking created for Amit Singh", "Plot A-102 – Eco Vista", "Today, 11:20 AM"],
          ["userPlus", "New customer added", "Priya Sharma", "Today, 10:05 AM"],
          ["layers", "New investor added", "Rakesh Verma", "Yesterday, 04:30 PM"],
          ["sales", "Payment verified (Customer)", "Amit Singh – ₹50,000", "10 Oct 2026, 02:15 PM"],
        ] as const).map(([icon, title, detail, time]) => <li key={title} className="flex items-center gap-3 py-2.5"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-primary"><Icon name={icon} className="h-5 w-5" /></span><div className="min-w-0 flex-1"><strong className="block truncate text-sm">{title}</strong><span className="block truncate text-xs text-slate-600">{detail}</span></div><time className="shrink-0 text-right text-xs text-slate-600">{time}</time></li>)}</ul>
      </SectionCard>
      <SectionCard title="Quick Actions" icon="lightning">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{actions.map((action) => <Link key={action.title} href={action.href} className={`flex min-h-24 min-w-0 flex-col items-center justify-center rounded-xl p-3 text-center transition hover:brightness-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${action.tint}`}><Icon name={action.icon} className="h-7 w-7" /><strong className="mt-1 text-base leading-tight">{action.title}</strong><span className="mt-1 text-xs leading-tight text-slate-700">{action.hint}</span></Link>)}</div>
      </SectionCard>
    </section>
  </div>;
}

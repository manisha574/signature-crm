"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "../icons";

export default function RealEstatePageShell({
  title,
  description,
  breadcrumb,
  children,
  action,
}: {
  title: string;
  description: string;
  breadcrumb: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-[1600px] space-y-4">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="font-medium text-primary hover:underline">Dashboard</Link></li>
          <li aria-hidden="true">/</li>
          <li>Projects &amp; Plots</li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-slate-800">{breadcrumb}</li>
        </ol>
      </nav>
      <header className="flex min-h-24 items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[linear-gradient(100deg,#eef6ff_0%,#dcecff_100%)] px-5 py-4 shadow-sm">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-white text-primary shadow-sm"><Icon name="project" className="h-7 w-7" /></span>
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">{title}</h1>
            <p className="mt-1 text-sm text-slate-600">{description}</p>
          </div>
        </div>
        {action}
      </header>
      {children}
    </div>
  );
}

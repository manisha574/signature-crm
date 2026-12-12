import type { ReactNode } from "react";
import type { IconName } from "../../lib/mock-data";
import { Icon } from "../icons";

export default function FormSection({ title, icon, children, accent = false, blueAccent = false }: { title: string; icon: IconName; children: ReactNode; accent?: boolean; blueAccent?: boolean }) {
  return (
    <section className={`overflow-hidden rounded-xl border bg-white shadow-[0_1px_3px_rgba(15,23,42,0.07)] ${blueAccent ? "border-blue-200" : accent ? "border-amber-300" : "border-sidebar/25"}`}>
      <h2 className={`flex items-center gap-2 border-l-4 px-4 py-2.5 text-base font-bold sm:text-lg ${blueAccent ? "border-sky-300 bg-sidebar text-white" : accent ? "border-amber-500 bg-amber-50 text-slate-900" : "border-amber-400 bg-sidebar text-white"}`}>
        <Icon name={icon} className={`h-5 w-5 shrink-0 ${accent && !blueAccent ? "text-amber-700" : "text-white"}`} />
        <span>{title}</span>
      </h2>
      <div className="grid grid-cols-1 gap-x-5 gap-y-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">{children}</div>
    </section>
  );
}

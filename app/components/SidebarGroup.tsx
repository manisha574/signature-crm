import type { IconName } from "../lib/mock-data";
import type { SidebarChild } from "../lib/dashboards/types";
import { Icon } from "./icons";

export default function SidebarGroup({
  label,
  icon,
  items,
  expanded,
  submenuId,
  onToggle,
  onNavigate,
}: {
  label: string;
  icon: IconName;
  items: SidebarChild[];
  expanded: boolean;
  submenuId: string;
  onToggle: () => void;
  onNavigate?: () => void;
}) {
  return (
    <li>
      <button type="button" aria-expanded={expanded} aria-controls={submenuId} onClick={onToggle} className="flex min-h-12 w-full items-center gap-4 rounded-control px-3 text-left text-[15px] text-slate-100 transition-colors hover:bg-white/10 focus-visible:outline-offset-2">
        <Icon name={icon} className="h-6 w-6 shrink-0" />
        <span className="flex-1">{label}</span>
        <Icon name="chevron" className={`h-4 w-4 transition-transform ${expanded ? "rotate-0" : "-rotate-90"}`} />
      </button>
      <ul id={submenuId} hidden={!expanded} className="ml-6 mt-1 space-y-0.5 border-l border-white/15 pl-4">
        {items.map((child) => (
          <li key={child.id}>
            <a href={child.href} onClick={onNavigate} className="flex min-h-9 items-center rounded-md px-2 text-[14px] text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-offset-2">{child.label}</a>
          </li>
        ))}
      </ul>
    </li>
  );
}

import type { IconName } from "../lib/mock-data";
import type { SidebarChild } from "../lib/dashboards/types";
import { Icon } from "./icons";

export default function SidebarGroup({
  label,
  icon,
  items,
  expanded,
  highlightActive = false,
  showChildBullets = false,
  compact = false,
  submenuId,
  onToggle,
  onNavigate,
  activePath,
}: {
  label: string;
  icon: IconName;
  items: SidebarChild[];
  expanded: boolean;
  highlightActive?: boolean;
  showChildBullets?: boolean;
  compact?: boolean;
  submenuId: string;
  onToggle: () => void;
  onNavigate?: () => void;
  activePath?: string;
}) {
  return (
    <li>
      <button type="button" aria-expanded={expanded} aria-controls={submenuId} onClick={onToggle} className={`flex w-full items-center rounded-control text-left text-slate-100 transition-colors hover:bg-white/10 focus-visible:outline-offset-2 ${compact ? "min-h-10 gap-3 px-3 text-sm" : "min-h-12 gap-4 px-3 text-[15px]"}`}>
        <Icon name={icon} className={compact ? "h-5 w-5 shrink-0" : "h-6 w-6 shrink-0"} />
        <span className="flex-1">{label}</span>
        <Icon name="chevron" className={`h-4 w-4 transition-transform ${expanded ? "rotate-0" : "-rotate-90"}`} />
      </button>
      <ul id={submenuId} hidden={!expanded} className={`ml-6 border-l border-white/15 ${compact ? "mt-0.5 space-y-0 pl-3" : "mt-1 space-y-0.5 pl-4"}`}>
        {items.map((child) => (
          <li key={child.id}>
            <a href={child.href} onClick={onNavigate} aria-current={activePath === child.href || Boolean(child.href.startsWith("#") && activePath?.endsWith(child.href)) ? "page" : undefined} className={`flex items-center gap-2 rounded-md px-2 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-offset-2 ${compact ? "min-h-7 text-[13px]" : "min-h-9 text-[14px]"} ${activePath === child.href || Boolean(child.href.startsWith("#") && activePath?.endsWith(child.href)) ? highlightActive ? "bg-primary font-semibold text-white shadow-sm" : "font-semibold text-white" : "text-slate-200"}`}>
              {showChildBullets && <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />}
              {child.label}
            </a>
          </li>
        ))}
      </ul>
    </li>
  );
}

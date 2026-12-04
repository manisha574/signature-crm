import type { SalesPoint } from "../lib/dashboards/types";

export default function LineChart({ points, ariaLabel }: { points: SalesPoint[]; ariaLabel: string }) {
  const max = Math.max(100_000_000, ...points.map((point) => point.value));
  const coordinates = points.map((point, index) => ({
    x: points.length < 2 ? 180 : 24 + (index * 328) / (points.length - 1),
    y: 144 - (point.value / max) * 120,
  }));
  const line = coordinates.map((point, index) => `${index ? "L" : "M"} ${point.x} ${point.y}`).join(" ");
  const area = `${line} L ${coordinates.at(-1)?.x ?? 352} 152 L ${coordinates[0]?.x ?? 24} 152 Z`;

  return (
    <svg viewBox="0 0 380 190" preserveAspectRatio="xMidYMid meet" role="img" aria-label={ariaLabel} className="block h-44 w-full overflow-visible">
      {[24, 48, 72, 96, 120, 144].map((y, index) => <g key={y}><line x1="24" x2="352" y1={y} y2={y} stroke="#e5e7eb" strokeWidth="1" /><text x="18" y={y + 4} textAnchor="end" className="fill-slate-600 text-[10px]">{10 - index * 2} Cr</text></g>)}
      <path d={area} fill="#dbeafe" opacity="0.9" />
      <path d={line} fill="none" stroke="#2563eb" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {coordinates.map((point, index) => <g key={`${points[index].label}-${point.x}`}><circle cx={point.x} cy={point.y} r="4" fill="white" stroke="#2563eb" strokeWidth="2.5" /><text x={point.x} y="174" textAnchor="middle" className="fill-slate-800 text-[10px] font-medium">{points[index].label}</text></g>)}
    </svg>
  );
}

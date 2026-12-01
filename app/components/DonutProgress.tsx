export default function DonutProgress({ value, label }: { value: number; label: string }) {
  const percentage = Math.max(0, Math.min(100, value));
  const radius = 48;
  const circumference = 2 * Math.PI * radius;

  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={`${label}: ${percentage}%`} className="h-36 w-36 shrink-0">
      <circle cx="60" cy="60" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="11" />
      <circle cx="60" cy="60" r={radius} fill="none" stroke="#16a34a" strokeWidth="11" strokeLinecap="round" strokeDasharray={`${circumference}`} strokeDashoffset={`${circumference * (1 - percentage / 100)}`} transform="rotate(-90 60 60)" />
      <text x="60" y="66" textAnchor="middle" className="fill-slate-950 text-[21px] font-extrabold">{percentage}%</text>
    </svg>
  );
}

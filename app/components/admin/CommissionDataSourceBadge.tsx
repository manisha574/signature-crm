export default function CommissionDataSourceBadge({
  source,
}: {
  source: "live" | "demo";
}) {
  return source === "live" ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-green-900">
      <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
      Live Data
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-900">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      Demo Preview
    </span>
  );
}

export type CommissionDataSource<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; source: "live" | "demo"; records: T[] };

export type ResolvedCommissionDataSource<T> = Extract<
  CommissionDataSource<T>,
  { status: "ready" }
>;

export function resolveCommissionDataSource<T>(
  records: T[],
  demoRecords: T[],
): ResolvedCommissionDataSource<T> {
  return records.length
    ? { status: "ready", source: "live", records }
    : { status: "ready", source: "demo", records: demoRecords };
}

export function commissionDataSourceError<T>(
  error: unknown,
  fallbackMessage: string,
): CommissionDataSource<T> {
  return {
    status: "error",
    message: error instanceof Error ? error.message : fallbackMessage,
  };
}

import type { CustomerSummary } from "./api";

export type CustomerFilters = {
  search: string;
  status: string;
  registeredFrom: string;
  registeredTo: string;
};

export function filterCustomers(records: CustomerSummary[], filters: CustomerFilters) {
  const search = filters.search.trim().toLowerCase();
  return records.filter((record) => {
    const matchesSearch = !search || [record.display_name, record.mobile, record.sg_id, record.username]
      .filter((value): value is string => Boolean(value))
      .some((value) => value.toLowerCase().includes(search));
    const matchesStatus = filters.status === "ALL" || record.account_status === filters.status;
    const date = record.created_at.slice(0, 10);
    const matchesFrom = !filters.registeredFrom || date >= filters.registeredFrom;
    const matchesTo = !filters.registeredTo || date <= filters.registeredTo;
    return matchesSearch && matchesStatus && matchesFrom && matchesTo;
  });
}

export function paginateCustomers(records: CustomerSummary[], page: number, pageSize: number) {
  const safePage = Math.max(1, page);
  const start = (safePage - 1) * pageSize;
  return records.slice(start, start + pageSize);
}

export function customersToCsv(records: CustomerSummary[]) {
  const header = ["Customer ID", "Name", "Mobile", "Status", "Registered On"];
  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const rows = records.map((record) => [
    record.sg_id ?? "",
    record.display_name,
    record.mobile ?? "",
    record.account_status,
    record.created_at,
  ].map(escape).join(","));
  return [header.map(escape).join(","), ...rows].join("\r\n");
}

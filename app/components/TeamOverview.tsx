import { formatCurrency } from "../lib/mock-data";
import type { TeamOverviewRow } from "../lib/dashboards/types";
import DataTable from "./DataTable";
import SectionCard from "./SectionCard";

export default function TeamOverview({ title, icon, rows }: { title: string; icon: "team"; rows: TeamOverviewRow[] }) {
  const columns = [
    { key: "role", label: "Role", render: (row: TeamOverviewRow) => <span className={row.role === "Total" ? "font-bold" : "font-medium"}>{row.role}</span> },
    { key: "total", label: "Total", render: (row: TeamOverviewRow) => row.total },
    { key: "active", label: "Active", render: (row: TeamOverviewRow) => row.active },
    { key: "sales", label: "Total Sales", render: (row: TeamOverviewRow) => formatCurrency(row.totalSales) },
    { key: "bookings", label: "Bookings", render: (row: TeamOverviewRow) => row.bookings },
  ];

  return (
    <SectionCard title={title} icon={icon}>
      <DataTable rows={rows} columns={columns} rowKey={(row) => row.role} emptyLabel="No team data" />
    </SectionCard>
  );
}

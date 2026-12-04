import { dashboardCopy, formatCurrency, type Booking } from "../lib/mock-data";
import { Icon } from "./icons";
import StatusPill from "./StatusPill";

type RecentBookingsProps = {
  bookings: Booking[];
  copy: typeof dashboardCopy.bookings;
  showRowNumber?: boolean;
};

export default function RecentBookings({ bookings, copy, showRowNumber = false }: RecentBookingsProps) {
  return (
    <section aria-labelledby="recent-bookings-title" className="min-w-0 rounded-card border border-card-border bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.09)] sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id="recent-bookings-title" className="flex items-center gap-3 text-xl font-bold tracking-tight text-slate-950">
          <Icon name="bookings" className="h-6 w-6 shrink-0 text-slate-800" />
          {copy.title}
        </h2>
        <a href={copy.viewAllHref} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:text-blue-700 focus-visible:outline-offset-2">{copy.viewAll}<Icon name="arrowRight" className="h-4 w-4" /></a>
      </div>

      <div className="mt-4 w-full min-w-0 overflow-x-auto min-[1280px]:overflow-x-hidden">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm text-slate-900 min-[1280px]:min-w-0 min-[1280px]:table-fixed min-[1280px]:text-[14px]">
          <colgroup>
            <col className="w-[17%]" /><col className="w-[18%]" /><col className="w-[20%]" /><col className="w-[12%]" /><col className="w-[18%]" /><col className="w-[15%]" />
          </colgroup>
          <thead>
            <tr className="bg-slate-100 text-[13px] font-bold text-slate-950">
              {showRowNumber && <th scope="col" className="whitespace-nowrap px-3 py-3 min-[1280px]:px-1.5">#</th>}
              <th scope="col" className="px-3 py-3 min-[1280px]:px-1.5">{showRowNumber ? "Booking ID" : copy.columns.reference}</th>
              <th scope="col" className="px-3 py-3 min-[1280px]:px-1.5">{showRowNumber ? "Customer Name" : copy.columns.customer}</th>
              <th scope="col" className="px-3 py-3 min-[1280px]:px-1.5">{copy.columns.project}</th>
              {!showRowNumber && <th scope="col" className="px-3 py-3 min-[1280px]:px-1.5">{copy.columns.plot}</th>}
              <th scope="col" className="whitespace-nowrap px-3 py-3 min-[1280px]:px-1.5">{copy.columns.amount}</th>
              <th scope="col" className="px-3 py-3 min-[1280px]:px-1.5">{copy.columns.status}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings.length > 0 ? bookings.map((booking, index) => (
              <tr key={booking.id}>
                {showRowNumber && <td className="whitespace-nowrap px-3 py-3.5 min-[1280px]:px-1.5">{index + 1}</td>}
                <td className="whitespace-nowrap px-3 py-3.5 min-[1280px]:px-1.5">{booking.id}</td>
                <td className="px-3 py-3.5 font-medium min-[1280px]:px-1.5"><span className="block truncate">{booking.customer}</span></td>
                <td className="px-3 py-3.5 min-[1280px]:px-1.5"><span className="block truncate">{booking.project}</span></td>
                {!showRowNumber && <td className="whitespace-nowrap px-3 py-3.5 min-[1280px]:px-1.5">{booking.plotNumber}</td>}
                <td className="whitespace-nowrap px-3 py-3.5 font-medium min-[1280px]:px-1.5">{formatCurrency(booking.amount)}</td>
                <td className="px-3 py-3.5 min-[1280px]:px-1.5">
                  <StatusPill status={booking.status} />
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-sm text-slate-500">{copy.empty}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

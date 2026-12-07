export const BOOKING_STATUS = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
} as const;

export type BookingStatus = (typeof BOOKING_STATUS)[keyof typeof BOOKING_STATUS];

export const BOOKING_STATUSES = Object.values(BOOKING_STATUS) as BookingStatus[];

export const BOOKING_STATUS_LABELS: Record<BookingStatus, "Pending" | "Confirmed" | "Rejected" | "Cancelled"> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
};

// Total Booking Value = sum of totalValue for non-rejected, non-cancelled bookings; basis pending client confirmation.
export const TOTAL_BOOKING_VALUE_STATUSES: readonly BookingStatus[] = [
  BOOKING_STATUS.PENDING,
  BOOKING_STATUS.CONFIRMED,
];

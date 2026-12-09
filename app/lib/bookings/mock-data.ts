import { parseMoneyPaise } from "@/src/lib/financial/money";
import { BOOKING_STATUS, type BookingStatus } from "./constants";

export type BookingListRow = {
  bookingId: string;
  customerName: string;
  project: string;
  plotNumber: string;
  plotType: string;
  bookingAmount: bigint;
  totalValue: bigint;
  status: BookingStatus;
};

export const bookingProjects = ["Eco Vista", "Signature Greens", "Signature Homes"] as const;

export const bookingRows: BookingListRow[] = [
  { bookingId: "BKG-0107", customerName: "Amit Kumar", project: "Eco Vista", plotNumber: "E-014", plotType: "Residential", bookingAmount: parseMoneyPaise("100000"), totalValue: parseMoneyPaise("1250000"), status: BOOKING_STATUS.PENDING },
  { bookingId: "BKG-0106", customerName: "Priya Singh", project: "Signature Greens", plotNumber: "G-021", plotType: "Residential", bookingAmount: parseMoneyPaise("100000"), totalValue: parseMoneyPaise("1000000"), status: BOOKING_STATUS.CONFIRMED },
  { bookingId: "BKG-0105", customerName: "Rakesh Sharma", project: "Eco Vista", plotNumber: "E-011", plotType: "Residential", bookingAmount: parseMoneyPaise("80000"), totalValue: parseMoneyPaise("800000"), status: BOOKING_STATUS.CONFIRMED },
  { bookingId: "BKG-0104", customerName: "Neha Verma", project: "Signature Homes", plotNumber: "S-008", plotType: "Residential", bookingAmount: parseMoneyPaise("150000"), totalValue: parseMoneyPaise("1500000"), status: BOOKING_STATUS.PENDING },
  { bookingId: "BKG-0103", customerName: "Sandeep Rao", project: "Eco Vista", plotNumber: "E-005", plotType: "Residential", bookingAmount: parseMoneyPaise("270000"), totalValue: parseMoneyPaise("2700000"), status: BOOKING_STATUS.CONFIRMED },
];

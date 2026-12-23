export type PaymentStatus =
  | "PENDING_VERIFICATION"
  | "APPROVAL_QUEUE"
  | "APPROVED"
  | "REJECTED"
  | "CORRECTION";

export type PaymentRecord = {
  id: string;
  customerName: string;
  customerId: string;
  bookingId: string;
  project: string;
  plot: string;
  paymentType: "Booking" | "Installment";
  amount: number;
  paymentDate: string;
  paymentMethod: "UPI" | "NEFT" | "RTGS" | "Bank Transfer" | "Cheque";
  status: PaymentStatus;
  submittedOn: string;
  verifiedOn: string | null;
  verifiedBy: string | null;
  approvedOn: string | null;
  approvedBy: string | null;
  externalReference: string;
  reason: string | null;
  remarks: string | null;
  agreementValue: number;
};

export const demoPaymentRecords: PaymentRecord[] = [
  { id: "DEMO-RC-000462", customerName: "Aarav Mehta", customerId: "DEMO-CUST-001", bookingId: "DEMO-BK-000177", project: "Eco Vista", plot: "B-008", paymentType: "Booking", amount: 276000, paymentDate: "2026-12-10", paymentMethod: "UPI", status: "APPROVED", submittedOn: "2026-12-10T09:18:00", verifiedOn: "2026-12-10T09:42:00", verifiedBy: "Demo Office Team", approvedOn: "2026-12-10T10:12:00", approvedBy: "Demo Admin", externalReference: "DEMO-UTR-872041", reason: null, remarks: null, agreementValue: 5000000 },
  { id: "DEMO-RC-000461", customerName: "Diya Kapoor", customerId: "DEMO-CUST-002", bookingId: "DEMO-BK-000176", project: "Green Hills", plot: "C-003", paymentType: "Installment", amount: 180000, paymentDate: "2026-12-10", paymentMethod: "NEFT", status: "APPROVAL_QUEUE", submittedOn: "2026-12-10T08:36:00", verifiedOn: "2026-12-10T10:04:00", verifiedBy: "Demo Verification Team", approvedOn: null, approvedBy: null, externalReference: "DEMO-UTR-872018", reason: null, remarks: null, agreementValue: 4200000 },
  { id: "DEMO-RC-000460", customerName: "Rohan Shah", customerId: "DEMO-CUST-003", bookingId: "DEMO-BK-000175", project: "Eco Vista", plot: "A-010", paymentType: "Installment", amount: 124800, paymentDate: "2026-12-09", paymentMethod: "RTGS", status: "PENDING_VERIFICATION", submittedOn: "2026-12-09T15:22:00", verifiedOn: null, verifiedBy: null, approvedOn: null, approvedBy: null, externalReference: "DEMO-UTR-871996", reason: null, remarks: null, agreementValue: 3900000 },
  { id: "DEMO-RC-000459", customerName: "Nisha Rao", customerId: "DEMO-CUST-004", bookingId: "DEMO-BK-000174", project: "Lake View", plot: "D-002", paymentType: "Booking", amount: 300000, paymentDate: "2026-12-08", paymentMethod: "UPI", status: "APPROVED", submittedOn: "2026-12-08T11:10:00", verifiedOn: "2026-12-08T11:24:00", verifiedBy: "Demo Office Team", approvedOn: "2026-12-08T12:02:00", approvedBy: "Demo Admin", externalReference: "DEMO-UTR-871842", reason: null, remarks: null, agreementValue: 6400000 },
  { id: "DEMO-RC-000458", customerName: "Kabir Malhotra", customerId: "DEMO-CUST-005", bookingId: "DEMO-BK-000173", project: "Green Hills", plot: "C-006", paymentType: "Installment", amount: 90000, paymentDate: "2026-12-07", paymentMethod: "Bank Transfer", status: "CORRECTION", submittedOn: "2026-12-07T10:08:00", verifiedOn: "2026-12-07T13:14:00", verifiedBy: "Demo Verification Team", approvedOn: null, approvedBy: null, externalReference: "DEMO-UTR-871721", reason: "Submitted transaction reference is incomplete.", remarks: "Provide the complete bank reference for review.", agreementValue: 4500000 },
  { id: "DEMO-RC-000457", customerName: "Tara Iyer", customerId: "DEMO-CUST-006", bookingId: "DEMO-BK-000172", project: "Lake View", plot: "C-001", paymentType: "Installment", amount: 250000, paymentDate: "2026-12-06", paymentMethod: "NEFT", status: "PENDING_VERIFICATION", submittedOn: "2026-12-06T09:30:00", verifiedOn: null, verifiedBy: null, approvedOn: null, approvedBy: null, externalReference: "DEMO-UTR-871605", reason: null, remarks: null, agreementValue: 7200000 },
  { id: "DEMO-RC-000456", customerName: "Mira Desai", customerId: "DEMO-CUST-007", bookingId: "DEMO-BK-000171", project: "Eco Vista", plot: "B-003", paymentType: "Installment", amount: 264800, paymentDate: "2026-12-05", paymentMethod: "RTGS", status: "APPROVAL_QUEUE", submittedOn: "2026-12-05T14:12:00", verifiedOn: "2026-12-05T15:02:00", verifiedBy: "Demo Office Team", approvedOn: null, approvedBy: null, externalReference: "DEMO-UTR-871488", reason: null, remarks: null, agreementValue: 5800000 },
  { id: "DEMO-RC-000455", customerName: "Ishaan Verma", customerId: "DEMO-CUST-008", bookingId: "DEMO-BK-000170", project: "Signature City", plot: "A-005", paymentType: "Installment", amount: 496000, paymentDate: "2026-12-04", paymentMethod: "Cheque", status: "REJECTED", submittedOn: "2026-12-04T11:40:00", verifiedOn: "2026-12-04T13:20:00", verifiedBy: "Demo Verification Team", approvedOn: null, approvedBy: null, externalReference: "DEMO-CHQ-01942", reason: "Payment proof could not be matched to the booking.", remarks: "Illustrative rejection reason.", agreementValue: 8500000 },
  { id: "DEMO-RC-000454", customerName: "Leela Nair", customerId: "DEMO-CUST-009", bookingId: "DEMO-BK-000169", project: "Green Hills", plot: "A-005", paymentType: "Installment", amount: 320000, paymentDate: "2026-12-03", paymentMethod: "UPI", status: "APPROVED", submittedOn: "2026-12-03T08:55:00", verifiedOn: "2026-12-03T09:12:00", verifiedBy: "Demo Office Team", approvedOn: "2026-12-03T10:00:00", approvedBy: "Demo Admin", externalReference: "DEMO-UTR-871224", reason: null, remarks: null, agreementValue: 6800000 },
  { id: "DEMO-RC-000453", customerName: "Arjun Bose", customerId: "DEMO-CUST-010", bookingId: "DEMO-BK-000168", project: "Lake View", plot: "B-004", paymentType: "Booking", amount: 500000, paymentDate: "2026-12-02", paymentMethod: "NEFT", status: "PENDING_VERIFICATION", submittedOn: "2026-12-02T12:15:00", verifiedOn: null, verifiedBy: null, approvedOn: null, approvedBy: null, externalReference: "DEMO-UTR-871105", reason: null, remarks: null, agreementValue: 9100000 },
  { id: "DEMO-RC-000452", customerName: "Anaya Pillai", customerId: "DEMO-CUST-011", bookingId: "DEMO-BK-000167", project: "Eco Vista", plot: "A-004", paymentType: "Installment", amount: 120000, paymentDate: "2026-12-01", paymentMethod: "Bank Transfer", status: "CORRECTION", submittedOn: "2026-12-01T10:26:00", verifiedOn: "2026-12-01T11:48:00", verifiedBy: "Demo Verification Team", approvedOn: null, approvedBy: null, externalReference: "DEMO-UTR-870982", reason: "Booking identifier does not match the payment reference.", remarks: "Resubmission required in this preview.", agreementValue: 3600000 },
  { id: "DEMO-RC-000451", customerName: "Neil Sethi", customerId: "DEMO-CUST-012", bookingId: "DEMO-BK-000166", project: "Signature City", plot: "D-009", paymentType: "Installment", amount: 180000, paymentDate: "2026-11-29", paymentMethod: "RTGS", status: "APPROVED", submittedOn: "2026-11-29T09:10:00", verifiedOn: "2026-11-29T09:46:00", verifiedBy: "Demo Office Team", approvedOn: "2026-11-29T10:30:00", approvedBy: "Demo Admin", externalReference: "DEMO-UTR-870761", reason: null, remarks: null, agreementValue: 5400000 },
];

export type EmiStatus = "Paid" | "Pending" | "Overdue";
export type EmiPlan = {
  id: string;
  customerName: string;
  customerId: string;
  bookingId: string;
  project: string;
  plot: string;
  installment: number;
  totalInstallments: number;
  amount: number;
  dueDate: string;
  status: EmiStatus;
  agreementValue: number;
  totalPaid: number;
};

export const demoEmiPlans: EmiPlan[] = [
  { id: "DEMO-EMI-001", customerName: "Aarav Mehta", customerId: "DEMO-CUST-001", bookingId: "DEMO-BK-000177", project: "Eco Vista", plot: "B-008", installment: 4, totalInstallments: 12, amount: 180000, dueDate: "2026-12-10", status: "Paid", agreementValue: 5000000, totalPaid: 1752500 },
  { id: "DEMO-EMI-002", customerName: "Diya Kapoor", customerId: "DEMO-CUST-002", bookingId: "DEMO-BK-000176", project: "Green Hills", plot: "C-003", installment: 3, totalInstallments: 12, amount: 180000, dueDate: "2026-12-10", status: "Pending", agreementValue: 4200000, totalPaid: 1260000 },
  { id: "DEMO-EMI-003", customerName: "Rohan Shah", customerId: "DEMO-CUST-003", bookingId: "DEMO-BK-000175", project: "Eco Vista", plot: "A-010", installment: 4, totalInstallments: 10, amount: 124800, dueDate: "2026-12-20", status: "Pending", agreementValue: 3900000, totalPaid: 1497600 },
  { id: "DEMO-EMI-004", customerName: "Nisha Rao", customerId: "DEMO-CUST-004", bookingId: "DEMO-BK-000174", project: "Lake View", plot: "D-002", installment: 5, totalInstallments: 12, amount: 300000, dueDate: "2026-11-20", status: "Overdue", agreementValue: 6400000, totalPaid: 1800000 },
  { id: "DEMO-EMI-005", customerName: "Kabir Malhotra", customerId: "DEMO-CUST-005", bookingId: "DEMO-BK-000173", project: "Green Hills", plot: "C-006", installment: 6, totalInstallments: 12, amount: 90000, dueDate: "2026-10-10", status: "Overdue", agreementValue: 4500000, totalPaid: 1350000 },
  { id: "DEMO-EMI-006", customerName: "Tara Iyer", customerId: "DEMO-CUST-006", bookingId: "DEMO-BK-000172", project: "Lake View", plot: "C-001", installment: 4, totalInstallments: 12, amount: 250000, dueDate: "2026-12-05", status: "Paid", agreementValue: 7200000, totalPaid: 2500000 },
  { id: "DEMO-EMI-007", customerName: "Mira Desai", customerId: "DEMO-CUST-007", bookingId: "DEMO-BK-000171", project: "Eco Vista", plot: "B-003", installment: 6, totalInstallments: 12, amount: 264800, dueDate: "2026-12-15", status: "Pending", agreementValue: 5800000, totalPaid: 1588800 },
  { id: "DEMO-EMI-008", customerName: "Ishaan Verma", customerId: "DEMO-CUST-008", bookingId: "DEMO-BK-000170", project: "Signature City", plot: "A-005", installment: 5, totalInstallments: 10, amount: 496000, dueDate: "2026-11-05", status: "Overdue", agreementValue: 8500000, totalPaid: 2480000 },
  { id: "DEMO-EMI-009", customerName: "Leela Nair", customerId: "DEMO-CUST-009", bookingId: "DEMO-BK-000169", project: "Green Hills", plot: "A-005", installment: 8, totalInstallments: 12, amount: 320000, dueDate: "2026-12-03", status: "Paid", agreementValue: 6800000, totalPaid: 3840000 },
  { id: "DEMO-EMI-010", customerName: "Arjun Bose", customerId: "DEMO-CUST-010", bookingId: "DEMO-BK-000168", project: "Lake View", plot: "B-004", installment: 3, totalInstallments: 10, amount: 500000, dueDate: "2027-01-02", status: "Pending", agreementValue: 9100000, totalPaid: 1500000 },
];

export type RefundRequest = {
  id: string;
  requestType: "Refund" | "Adjustment";
  customerName: string;
  customerId: string;
  bookingId: string;
  project: string;
  plot: string;
  amount: number;
  requestedOn: string;
  status: "Pending" | "Approved" | "Rejected";
  reason: string;
  remarks: string;
};

export const demoRefundRequests: RefundRequest[] = [
  { id: "DEMO-RF-000142", requestType: "Refund", customerName: "Aarav Mehta", customerId: "DEMO-CUST-001", bookingId: "DEMO-BK-000177", project: "Eco Vista", plot: "B-008", amount: 200000, requestedOn: "2026-12-10T11:20:00", status: "Pending", reason: "Booking cancellation review", remarks: "Illustrative request only." },
  { id: "DEMO-AD-000141", requestType: "Adjustment", customerName: "Diya Kapoor", customerId: "DEMO-CUST-002", bookingId: "DEMO-BK-000176", project: "Green Hills", plot: "C-003", amount: 50000, requestedOn: "2026-12-10T09:42:00", status: "Approved", reason: "Allocation correction", remarks: "Preview of an adjustment record." },
  { id: "DEMO-RF-000140", requestType: "Refund", customerName: "Rohan Shah", customerId: "DEMO-CUST-003", bookingId: "DEMO-BK-000175", project: "Eco Vista", plot: "A-010", amount: 150000, requestedOn: "2026-12-09T16:05:00", status: "Approved", reason: "Duplicate installment", remarks: "No payment has been initiated." },
  { id: "DEMO-AD-000139", requestType: "Adjustment", customerName: "Nisha Rao", customerId: "DEMO-CUST-004", bookingId: "DEMO-BK-000174", project: "Lake View", plot: "D-002", amount: 75000, requestedOn: "2026-12-08T14:31:00", status: "Pending", reason: "Payment allocation correction", remarks: "Awaiting review in demo data." },
  { id: "DEMO-RF-000138", requestType: "Refund", customerName: "Kabir Malhotra", customerId: "DEMO-CUST-005", bookingId: "DEMO-BK-000173", project: "Green Hills", plot: "C-006", amount: 300000, requestedOn: "2026-12-07T12:10:00", status: "Rejected", reason: "Refund eligibility review", remarks: "Illustrative rejection." },
  { id: "DEMO-AD-000137", requestType: "Adjustment", customerName: "Tara Iyer", customerId: "DEMO-CUST-006", bookingId: "DEMO-BK-000172", project: "Lake View", plot: "C-001", amount: 100000, requestedOn: "2026-12-06T10:08:00", status: "Approved", reason: "Correction to installment allocation", remarks: "Preview only; no ledger change." },
  { id: "DEMO-RF-000136", requestType: "Refund", customerName: "Mira Desai", customerId: "DEMO-CUST-007", bookingId: "DEMO-BK-000171", project: "Eco Vista", plot: "B-003", amount: 250000, requestedOn: "2026-12-05T15:36:00", status: "Pending", reason: "Customer refund request", remarks: "Awaiting review in demo data." },
  { id: "DEMO-AD-000135", requestType: "Adjustment", customerName: "Ishaan Verma", customerId: "DEMO-CUST-008", bookingId: "DEMO-BK-000170", project: "Signature City", plot: "A-005", amount: 60000, requestedOn: "2026-12-04T13:52:00", status: "Approved", reason: "Payment reconciliation", remarks: "Preview record only." },
];

export type LedgerEntry = {
  id: string;
  date: string;
  receiptId: string;
  customerName: string;
  customerId: string;
  bookingId: string;
  project: string;
  plot: string;
  paymentType: "Booking" | "Installment";
  description: string;
  amount: number;
  status: PaymentStatus;
  balance: number;
};

export const demoLedgerEntries: LedgerEntry[] = [
  { id: "DEMO-LEDGER-001", date: "2026-06-10", receiptId: "DEMO-RC-000401", customerName: "Aarav Mehta", customerId: "DEMO-CUST-001", bookingId: "DEMO-BK-000177", project: "Eco Vista", plot: "B-008", paymentType: "Booking", description: "Booking amount", amount: 276000, status: "APPROVED", balance: 4724000 },
  { id: "DEMO-LEDGER-002", date: "2026-07-10", receiptId: "DEMO-RC-000414", customerName: "Aarav Mehta", customerId: "DEMO-CUST-001", bookingId: "DEMO-BK-000177", project: "Eco Vista", plot: "B-008", paymentType: "Installment", description: "EMI - installment 1", amount: 180000, status: "APPROVED", balance: 4544000 },
  { id: "DEMO-LEDGER-003", date: "2026-08-10", receiptId: "DEMO-RC-000427", customerName: "Aarav Mehta", customerId: "DEMO-CUST-001", bookingId: "DEMO-BK-000177", project: "Eco Vista", plot: "B-008", paymentType: "Installment", description: "EMI - installment 2", amount: 180000, status: "APPROVED", balance: 4364000 },
  { id: "DEMO-LEDGER-004", date: "2026-09-10", receiptId: "DEMO-RC-000439", customerName: "Aarav Mehta", customerId: "DEMO-CUST-001", bookingId: "DEMO-BK-000177", project: "Eco Vista", plot: "B-008", paymentType: "Installment", description: "EMI - installment 3", amount: 180000, status: "APPROVED", balance: 4184000 },
  { id: "DEMO-LEDGER-005", date: "2026-10-10", receiptId: "DEMO-RC-000447", customerName: "Aarav Mehta", customerId: "DEMO-CUST-001", bookingId: "DEMO-BK-000177", project: "Eco Vista", plot: "B-008", paymentType: "Installment", description: "EMI - installment 4", amount: 180000, status: "APPROVED", balance: 4004000 },
  { id: "DEMO-LEDGER-006", date: "2026-11-10", receiptId: "DEMO-RC-000453", customerName: "Aarav Mehta", customerId: "DEMO-CUST-001", bookingId: "DEMO-BK-000177", project: "Eco Vista", plot: "B-008", paymentType: "Installment", description: "EMI - installment 5", amount: 180000, status: "APPROVED", balance: 3824000 },
  { id: "DEMO-LEDGER-007", date: "2026-12-10", receiptId: "DEMO-RC-000462", customerName: "Aarav Mehta", customerId: "DEMO-CUST-001", bookingId: "DEMO-BK-000177", project: "Eco Vista", plot: "B-008", paymentType: "Installment", description: "EMI - installment 6", amount: 180000, status: "APPROVED", balance: 3644000 },
  { id: "DEMO-LEDGER-008", date: "2027-01-10", receiptId: "DEMO-RC-000475", customerName: "Aarav Mehta", customerId: "DEMO-CUST-001", bookingId: "DEMO-BK-000177", project: "Eco Vista", plot: "B-008", paymentType: "Installment", description: "EMI - installment 7", amount: 180000, status: "PENDING_VERIFICATION", balance: 3464000 },
];

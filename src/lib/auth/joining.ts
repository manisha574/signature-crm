export const JOINING_REQUIREMENT = 11000;
export function minimumBookingAmount(): number { const configured = Number(process.env.MINIMUM_ASSOCIATE_BOOKING_AMOUNT); return Number.isFinite(configured) && configured > 0 ? configured : JOINING_REQUIREMENT; }
export function contributionForBooking(bookingAmount: number): number { return Math.max(0, Math.round(bookingAmount * 0.04 * 100) / 100); }
export function isJoiningRequirementMet(totalApprovedContribution: number): boolean { return totalApprovedContribution >= JOINING_REQUIREMENT; }
export function restrictedPermissionsAllowed(permission: string): boolean { return permission === "customers.create" || permission === "associates.create" || permission === "payments.view"; }
export function pendingPermissionsAllowed(permission: string): boolean { return permission === "dashboard.view"; }

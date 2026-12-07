export type PendingApprovalBannerCopy = {
  badge: string;
  heading: string;
  subheading: string | null;
  description: string;
};

export function isAccountActivated(accountStatus: string | null | undefined): boolean {
  return accountStatus === "ACTIVE" || accountStatus === "RESTRICTED";
}

export function getPendingApprovalBannerCopy(
  registrationStatus: string | null | undefined,
): PendingApprovalBannerCopy {
  if (registrationStatus === "APPROVED") {
    return {
      badge: "Registration Approved · Account Activation Pending",
      heading: "Registration Approved",
      subheading: "Account Activation Pending",
      description:
        "Your registration has been approved, but your account activation is still pending in the system. Full dashboard access unlocks only after your account status becomes active.",
    };
  }

  if (registrationStatus === "REJECTED") {
    return {
      badge: "Registration rejected",
      heading: "Registration Not Approved",
      subheading: null,
      description:
        "Your registration was rejected during review. Please contact the Admin team for assistance.",
    };
  }

  return {
    badge: "Pending Approval",
    heading: "Account Pending Approval",
    subheading: null,
    description:
      "Your password is set and your registration is with the Admin team for review. You can sign in again while you wait; full dashboard access starts after approval.",
  };
}

export function getAdminApprovedAccountMessage(accountStatus: string | undefined): string {
  if (accountStatus === "PENDING_APPROVAL") {
    return "Registration is approved, but account activation is incomplete (account status remains PENDING_APPROVAL). Backend/admin account reconciliation is required.";
  }
  return "Account activation status could not be confirmed; registration approval is shown separately.";
}

export async function checkApprovalStatusFromApi(
  fetchIdentity: () => Promise<{ account_status: string }>,
): Promise<{ shouldRefreshDashboard: boolean; accountStatus: string }> {
  const identity = await fetchIdentity();
  return {
    shouldRefreshDashboard: isAccountActivated(identity.account_status),
    accountStatus: identity.account_status,
  };
}

import type { CreateAssociateRegistrationInput } from "./api";

export type AssociateFormValues = {
  fullName: string; mobile: string; email: string; rank: string;
  dateOfBirth: string; gender: string; maritalStatus: string; profession: string; parentName: string;
  address: string; city: string; district: string; state: string; pinCode: string;
  pan: string; aadhaar: string;
  project: string; plotNumber: string; edc: string; plc: string; plotValue: string; bookingAmount: string; paymentMode: string; transactionId: string;
};

export type AssociateFormKey = keyof AssociateFormValues;
export type AssociateFormErrors = Partial<Record<AssociateFormKey | "declaration", string>>;

export function buildAssociateRegistrationDetails(values: AssociateFormValues): Omit<CreateAssociateRegistrationInput, "proposedRank"> {
  const bookingFields = {
    projectName: values.project,
    plotNumber: values.plotNumber.trim(),
    edc: values.edc,
    plc: values.plc,
    plotValue: values.plotValue,
    bookingAmount: values.bookingAmount,
    paymentMode: values.paymentMode,
    transactionId: values.transactionId.trim(),
  };
  const hasPlotDetails = Object.values(bookingFields).some((value) => value.trim().length > 0);

  return {
    email: values.email.trim(),
    displayName: values.fullName.trim(),
    mobile: `+91${values.mobile.replace(/\D/g, "")}`,
    joiningMethod: "IN_PERSON",
    applicantDetails: {
      dateOfBirth: values.dateOfBirth,
      gender: values.gender,
      maritalStatus: values.maritalStatus,
      profession: values.profession,
      parentName: values.parentName.trim(),
      address: values.address.trim(),
      city: values.city.trim(),
      district: values.district.trim(),
      state: values.state,
      pinCode: values.pinCode,
      pan: values.pan.trim().toUpperCase(),
      aadhaar: values.aadhaar.replace(/\D/g, ""),
    },
    declarationAccepted: true,
    ...(hasPlotDetails ? { plotBookingDetails: bookingFields } : {}),
  };
}

export function validateAssociateForm(values: AssociateFormValues, declaration: boolean): AssociateFormErrors {
  const next: AssociateFormErrors = {};
  const required: [AssociateFormKey, string][] = [
    ["fullName", "Full Name"], ["mobile", "Mobile Number"], ["email", "Email ID"], ["rank", "Proposed Rank"], ["dateOfBirth", "Date of Birth"],
    ["gender", "Gender"], ["maritalStatus", "Marital Status"], ["profession", "Profession"], ["parentName", "Father's / Spouse's Name"],
    ["address", "Current Address"], ["city", "City / Town"], ["district", "District"], ["state", "State"], ["pinCode", "PIN Code"],
    ["pan", "PAN Number"], ["aadhaar", "Aadhaar Number"],
  ];
  for (const [key, label] of required) if (!values[key].trim()) next[key] = `${label} is required.`;
  if (values.fullName.trim() && values.fullName.trim().length < 2) next.fullName = "Enter at least 2 characters.";
  if (values.mobile && !/^\d{10}$/.test(values.mobile.replace(/\D/g, ""))) next.mobile = "Enter a valid 10-digit Indian mobile number.";
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = "Enter a valid email address.";
  if (values.dateOfBirth && (Number.isNaN(Date.parse(values.dateOfBirth)) || new Date(values.dateOfBirth) > new Date())) next.dateOfBirth = "Enter a valid date of birth.";
  if (values.pinCode && !/^\d{6}$/.test(values.pinCode)) next.pinCode = "PIN Code must contain 6 digits.";
  if (values.pan && !/^[A-Z]{5}\d{4}[A-Z]$/.test(values.pan.trim().toUpperCase())) next.pan = "Enter a valid 10-character PAN.";
  if (values.aadhaar && !/^\d{12}$/.test(values.aadhaar.replace(/\D/g, ""))) next.aadhaar = "Aadhaar Number must contain 12 digits.";
  for (const key of ["edc", "plc", "plotValue", "bookingAmount"] as const) {
    const amount = values[key].trim();
    if (amount && (!Number.isFinite(Number(amount)) || Number(amount) <= 0)) next[key] = "Enter a positive amount.";
  }
  if (!declaration) next.declaration = "Please accept the declaration before continuing.";
  return next;
}

export async function validateAndSubmitAssociateForm<T>(
  values: AssociateFormValues,
  declaration: boolean,
  submit: () => Promise<T>,
): Promise<{ errors: AssociateFormErrors; result?: T }> {
  const errors = validateAssociateForm(values, declaration);
  if (Object.keys(errors).length > 0) return { errors };
  return { errors, result: await submit() };
}


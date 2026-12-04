"use client";

import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AssociateRankOption, AssociateSponsor } from "../../lib/associate-form-data";
import { ApiError, createAssociateRegistration, type AssociateJoiningMethod } from "../../lib/api";
import { Icon } from "../icons";
import { clearInvitationMemory, retainInvitationToken } from "../../lib/invitation-memory";
import FormField from "./FormField";
import FormSection from "./FormSection";

type FormValues = {
  fullName: string; mobile: string; email: string; rank: string;
  dateOfBirth: string; gender: string; maritalStatus: string; profession: string; parentName: string;
  address: string; city: string; district: string; state: string; pinCode: string;
  pan: string; aadhaar: string;
  project: string; plotNumber: string; edc: string; plc: string; plotValue: string; bookingAmount: string; paymentMode: string; transactionId: string;
};
type FormKey = keyof FormValues;
type FieldErrors = Partial<Record<FormKey | "declaration", string>>;
type RegistrationSuccess = { registrationId: string; sgId: string; username: string | null; invitationTokenRetained: boolean };

const emptyValues: FormValues = {
  fullName: "", mobile: "", email: "", rank: "", dateOfBirth: "", gender: "", maritalStatus: "", profession: "", parentName: "",
  address: "", city: "", district: "", state: "", pinCode: "", pan: "", aadhaar: "", project: "", plotNumber: "", edc: "", plc: "",
  plotValue: "", bookingAmount: "", paymentMode: "", transactionId: "",
};
const states = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"];
const professions = ["Business", "Salaried", "Self-employed", "Professional", "Homemaker", "Retired", "Other"];
const controlClass = "min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-[invalid=true]:border-red-500";
// Keep the form's existing default while satisfying the API's required joiningMethod field.
const joiningMethod: AssociateJoiningMethod = "IN_PERSON";
const inOfficeRegistrationContractPending = "The complete In-Office Associate registration API contract is still being updated. No account was created; please try again after the backend update is available.";

export default function AddAssociateForm({
  sponsor,
  rankOptions,
  canCreateInOfficeAssociate,
  projects,
  applicationDate,
}: {
  sponsor: AssociateSponsor | null;
  rankOptions: AssociateRankOption[];
  canCreateInOfficeAssociate: boolean;
  projects: string[];
  applicationDate: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [declaration, setDeclaration] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [processing, setProcessing] = useState(false);
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState<RegistrationSuccess | null>(null);
  const processingRef = useRef(false);

  function update<K extends FormKey>(key: K, value: FormValues[K]) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setSuccess(null);
    setFormError("");
  }

  function fieldProps(key: FormKey) {
    const descriptionIds = [errors[key] ? `${key}-error` : "", key === "bookingAmount" ? "bookingAmount-helper" : ""].filter(Boolean).join(" ") || undefined;
    return {
      id: key,
      name: key,
      value: values[key],
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => update(key, event.target.value),
      className: controlClass,
      "aria-invalid": Boolean(errors[key]),
      "aria-describedby": descriptionIds,
    };
  }

  function inputProps(key: FormKey, type = "text") {
    return { ...fieldProps(key), type, autoComplete: "off" as const };
  }

  function selectField(key: FormKey, options: string[], placeholder = "Select") {
    return <select {...fieldProps(key)}><option value="">{placeholder}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select>;
  }

  function validate() {
    const next: FieldErrors = {};
    const required: [FormKey, string][] = [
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (processingRef.current) return;
    processingRef.current = true;
    setProcessing(true);
    setSuccess(null);
    setFormError("");
    try {
      const nextErrors = validate();
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) return;

      if (values.rank === "IN_OFFICE_ASSOCIATE") {
        if (!canCreateInOfficeAssociate) {
          setFormError("Only a Super Admin can create an In-Office Associate.");
          return;
        }

        await submitInOfficeAssociateRegistration();
        return;
      }

      const applicantDetails = {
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
      };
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
      const result = await createAssociateRegistration({
        email: values.email.trim(),
        displayName: values.fullName.trim(),
        mobile: `+91${values.mobile.replace(/\D/g, "")}`,
        proposedRank: values.rank,
        joiningMethod,
        applicantDetails,
        declarationAccepted: true,
        ...(hasPlotDetails ? { plotBookingDetails: bookingFields } : {}),
      });
      retainInvitationToken(result.registration.id, result.invitationToken);
      setSuccess({
        registrationId: result.registration.id,
        sgId: result.sgId,
        username: result.username,
        invitationTokenRetained: Boolean(result.invitationToken),
      });
      setValues(emptyValues);
      setDeclaration(false);
      setErrors({});
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === "IN_OFFICE_REGISTRATION_CONTRACT_PENDING") {
          setFormError(error.message);
          return;
        }
        if (error.status === 401) {
          clearInvitationMemory();
          router.replace("/login");
          return;
        }
        if (error.status === 403) setFormError(error.message || "Your account cannot create this Associate registration.");
        else if (error.status === 400) setFormError(error.message || "Please correct the registration details.");
        else if (error.status === 409) setFormError(error.message || "An account with this email already exists.");
        else setFormError("The registration could not be completed due to a server error. Please try again.");
      } else {
        setFormError("Unable to connect to the server. Please check your connection and try again.");
      }
    } finally {
      processingRef.current = false;
      setProcessing(false);
    }
  }

  async function submitInOfficeAssociateRegistration(): Promise<never> {
    // The current direct-account endpoint omits the full joining-form details and approval flow.
    // Keep this branch isolated until the backend registration request contract is finalized.
    throw new ApiError(501, "IN_OFFICE_REGISTRATION_CONTRACT_PENDING", inOfficeRegistrationContractPending);
  }

  function renderField(id: FormKey, label: string, child: ReactNode, options: { required?: boolean; helper?: string; className?: string } = {}) {
    return <FormField id={id} label={label} required={options.required} error={errors[id]} helper={options.helper} className={options.className}>{child}</FormField>;
  }

  if (success) {
    return (
      <section aria-labelledby="associate-registration-success" className="rounded-xl border border-green-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 id="associate-registration-success" className="text-xl font-bold text-green-900">Registration created</h2>
        <p role="status" className="mt-2 text-sm leading-6 text-slate-700">The Associate registration has been created and is awaiting approval.</p>
        <dl className="mt-4 grid gap-3 rounded-lg bg-success-soft p-4 text-sm sm:grid-cols-2">
          <div><dt className="font-semibold text-slate-700">Registration ID</dt><dd className="mt-1 break-all text-slate-950">{success.registrationId}</dd></div>
          <div><dt className="font-semibold text-slate-700">Legacy SG ID (current API)</dt><dd className="mt-1 text-slate-950">{success.sgId}</dd></div>
          {success.username && <div><dt className="font-semibold text-slate-700">Username</dt><dd className="mt-1 text-slate-950">{success.username}</dd></div>}
        </dl>
        <p className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-950">{success.invitationTokenRetained ? "This registration is awaiting approval. Its invitation token is kept in browser memory and checked after approval. Reloading or opening Approval Requests in a new tab clears it." : "This registration is awaiting approval, but the API did not return an invitation token. A shareable link cannot be created from this response."}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link href="/associates/approvals" className="inline-flex min-h-11 items-center rounded-lg border border-primary px-5 text-sm font-semibold text-primary hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Go to Approval Requests</Link>
          <button type="button" onClick={() => setSuccess(null)} className="min-h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-offset-2">Add Another Associate</button>
        </div>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
      {formError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{formError}</p>}
      <div className="flex flex-col gap-3 rounded-xl border border-amber-300 bg-gradient-to-r from-amber-50 to-white p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-4">
          <div className="flex min-w-0 items-center gap-2">
            <Icon name="team" className="h-6 w-6 shrink-0 text-amber-700" />
            <span className="shrink-0 text-sm font-bold text-slate-800">Sponsor Name</span>
            <span className="min-w-0 flex-1 truncate rounded-md border border-amber-200 bg-white px-3 py-2 text-sm font-bold text-slate-900">{sponsor?.name ?? "Not applicable"}</span>
          </div>
          <span aria-hidden="true" className="hidden h-8 border-l border-amber-300 sm:block" />
          <div className="flex min-w-0 items-center gap-2">
            <Icon name="list" className="h-6 w-6 shrink-0 text-amber-700" />
            <span className="shrink-0 text-sm font-bold text-slate-800">Sponsor ID</span>
            <span className="min-w-0 flex-1 rounded-md border border-amber-200 bg-white px-3 py-2 text-sm font-bold text-slate-900">{sponsor?.id ?? "—"}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center justify-between gap-3 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm sm:block sm:min-w-36">
          <span className="font-semibold text-slate-700">Application Date</span>
          <span className="block font-medium text-slate-900">{applicationDate}</span>
        </div>
      </div>

      <FormSection title="1. Applicant (Associate) Information" icon="userPlus">
        {renderField("fullName", "Full Name (as per PAN)", <input {...inputProps("fullName")} autoComplete="name" />, { required: true, className: "sm:col-span-1 lg:col-span-2" })}
        {renderField("mobile", "Mobile Number", <div className="flex min-w-0"><span className="inline-flex min-h-11 items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-100 px-3 text-sm font-semibold text-slate-700">+91</span><input {...inputProps("mobile", "tel")} inputMode="numeric" maxLength={10} className={`${controlClass} rounded-l-none`} /></div>, { required: true, className: "lg:col-span-2" })}
        {renderField("email", "Email ID", <input {...inputProps("email", "email")} autoComplete="email" />, { required: true, className: "sm:col-span-1 lg:col-span-2" })}
        {renderField("rank", "Proposed Rank", <select {...fieldProps("rank")}><option value="">Select</option>{rankOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>, { required: true, className: "lg:col-span-2" })}
      </FormSection>

      <FormSection title="2. Personal Details" icon="team">
        {renderField("dateOfBirth", "Date of Birth", <input {...inputProps("dateOfBirth", "date")} />, { required: true })}
        {renderField("gender", "Gender", selectField("gender", ["Female", "Male", "Non-binary", "Prefer not to say"]), { required: true })}
        {renderField("maritalStatus", "Marital Status", selectField("maritalStatus", ["Single", "Married", "Divorced", "Widowed"]), { required: true })}
        {renderField("profession", "Profession", selectField("profession", professions), { required: true })}
        {renderField("parentName", "Father's / Spouse's Name", <input {...inputProps("parentName")} />, { required: true, className: "sm:col-span-2 lg:col-span-4" })}
      </FormSection>

      <FormSection title="3. Address Details" icon="home">
        {renderField("address", "Address (Current)", <input {...inputProps("address")} />, { required: true, className: "sm:col-span-2 lg:col-span-4" })}
        {renderField("city", "City / Town", <input {...inputProps("city")} />, { required: true })}
        {renderField("district", "District", <input {...inputProps("district")} />, { required: true })}
        {renderField("state", "State", selectField("state", states), { required: true })}
        {renderField("pinCode", "PIN Code", <input {...inputProps("pinCode", "text")} inputMode="numeric" maxLength={6} />, { required: true })}
      </FormSection>

      <FormSection title="4. ID Proof & Documents" icon="list">
        {renderField("pan", "PAN Number", <input {...inputProps("pan")} maxLength={10} autoCapitalize="characters" />, { required: true, className: "sm:col-span-1 lg:col-span-2" })}
        {renderField("aadhaar", "Aadhaar Number", <input {...inputProps("aadhaar")} inputMode="numeric" maxLength={12} />, { required: true, className: "sm:col-span-1 lg:col-span-2" })}
      </FormSection>

      <div className="overflow-hidden rounded-xl border border-sidebar/25 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.07)]">
        <h2 className="flex items-center gap-2 border-b border-slate-200 bg-sidebar px-4 py-3 text-base font-bold text-white sm:text-lg"><Icon name="layers" className="h-5 w-5" />5. Plot Booking Details <span className="text-xs font-medium text-slate-200 sm:text-sm">(Optional)</span></h2>
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
          {renderField("project", "Project Name", selectField("project", projects, "Select Project"))}
          {renderField("plotNumber", "Plot No.", <input {...inputProps("plotNumber")} />)}
          {renderField("edc", "EDC (₹)", <input {...inputProps("edc", "number")} min="0" step="0.01" inputMode="decimal" />)}
          {renderField("plc", "PLC (₹)", <input {...inputProps("plc", "number")} min="0" step="0.01" inputMode="decimal" />)}
          {renderField("plotValue", "Plot Value (₹)", <input {...inputProps("plotValue", "number")} min="0.01" step="0.01" inputMode="decimal" />)}
          {renderField("bookingAmount", "Booking Amount (₹)", <input {...inputProps("bookingAmount", "number")} min="0.01" step="0.01" inputMode="decimal" />)}
          {renderField("paymentMode", "Payment Mode", selectField("paymentMode", ["Cash", "UPI", "NEFT", "RTGS", "IMPS", "Cheque", "Other"], "Select Mode"))}
          {renderField("transactionId", "Transaction ID / UTR No.", <input {...inputProps("transactionId")} />)}
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-sidebar/25 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.07)]">
        <h2 className="flex items-center gap-2 border-l-4 border-amber-400 bg-sidebar px-4 py-2.5 text-base font-bold text-white sm:text-lg"><Icon name="check" className="h-5 w-5" />7. Declaration</h2>
        <div className="p-4 sm:p-5">
          <label className="flex items-start gap-3 text-sm leading-6 text-slate-800">
            <input type="checkbox" checked={declaration} onChange={(event) => { setDeclaration(event.target.checked); setErrors((previous) => ({ ...previous, declaration: undefined })); }} aria-invalid={Boolean(errors.declaration)} aria-describedby={errors.declaration ? "declaration-error" : undefined} className="mt-1 h-5 w-5 shrink-0 rounded border-slate-400 accent-primary focus-visible:outline-offset-2" />
            <span>I hereby declare that the information provided by me is true, complete and correct to the best of my knowledge. I agree to abide by the company&apos;s policies, terms &amp; conditions and code of conduct as an Associate.<span aria-hidden="true" className="ml-1 font-bold text-red-600">*</span></span>
          </label>
          {errors.declaration && <p id="declaration-error" role="alert" className="ml-8 mt-1 text-xs font-medium text-red-700">{errors.declaration}</p>}
        </div>
      </section>

      <div className="flex flex-col items-stretch gap-3 pb-1 sm:flex-row sm:justify-center">
        <button type="submit" disabled={processing} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border-b-4 border-amber-500 bg-sidebar px-7 py-3 font-bold text-white shadow-sm transition hover:bg-[#12345a] focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-70 sm:min-w-64">
          <Icon name="arrowRight" className="h-5 w-5" />{processing ? "Submitting…" : "Submit for Approval"}
        </button>
      </div>
    </form>
  );
}

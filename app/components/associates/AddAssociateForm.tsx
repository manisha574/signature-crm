"use client";

import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AssociateRankOption, AssociateSponsor } from "../../lib/associate-form-data";
import { ApiError, createAssociateRegistration, createInOfficeAssociateRegistration } from "../../lib/api";
import { Icon } from "../icons";
import { clearInvitationMemory, retainInvitationToken } from "../../lib/invitation-memory";
import { buildAssociateRegistrationDetails, validateAndSubmitAssociateForm, type AssociateFormErrors, type AssociateFormKey, type AssociateFormValues } from "../../lib/associate-form-validation";
import FormField from "./FormField";
import FormSection from "./FormSection";

type RegistrationSuccess = { registrationId: string; sgId: string; username: string | null; applicantName: string; proposedRank: string; invitationUrl: string; referredBy: string | null };

const emptyValues: AssociateFormValues = {
  fullName: "", mobile: "", email: "", rank: "", dateOfBirth: "", gender: "", maritalStatus: "", profession: "", parentName: "",
  address: "", city: "", district: "", state: "", pinCode: "", pan: "", aadhaar: "", project: "", plotNumber: "", edc: "", plc: "",
  plotValue: "", bookingAmount: "", paymentMode: "", transactionId: "",
};
const states = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"];
const professions = ["Business", "Salaried", "Self-employed", "Professional", "Homemaker", "Retired", "Other"];
const controlClass = "min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-[invalid=true]:border-red-500";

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
  const [values, setValues] = useState<AssociateFormValues>(emptyValues);
  const [declaration, setDeclaration] = useState(false);
  const [errors, setErrors] = useState<AssociateFormErrors>({});
  const [processing, setProcessing] = useState(false);
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState<RegistrationSuccess | null>(null);
  const [copiedInvitation, setCopiedInvitation] = useState(false);
  const [successError, setSuccessError] = useState("");
  const processingRef = useRef(false);

  function update<K extends AssociateFormKey>(key: K, value: AssociateFormValues[K]) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setSuccess(null);
    setFormError("");
  }

  function fieldProps(key: AssociateFormKey) {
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

  function inputProps(key: AssociateFormKey, type = "text") {
    return { ...fieldProps(key), type, autoComplete: "off" as const };
  }

  function selectField(key: AssociateFormKey, options: string[], placeholder = "Select") {
    return <select {...fieldProps(key)}><option value="">{placeholder}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select>;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (processingRef.current) return;
    processingRef.current = true;
    setProcessing(true);
    setSuccess(null);
    setFormError("");
    try {
      const { errors: nextErrors, result } = await validateAndSubmitAssociateForm(values, declaration, async () => {
        if (values.rank === "IN_OFFICE_ASSOCIATE" && !canCreateInOfficeAssociate) {
          throw new ApiError(403, "FORBIDDEN", "Your account cannot create an In-Office Associate registration.");
        }

        const registrationDetails = buildAssociateRegistrationDetails(values);
        return values.rank === "IN_OFFICE_ASSOCIATE"
          ? createInOfficeAssociateRegistration({ ...registrationDetails, officeRole: "IN_OFFICE_ASSOCIATE" })
          : createAssociateRegistration({ ...registrationDetails, proposedRank: values.rank });
      });
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) return;
      if (!result) return;
      retainInvitationToken(result.registration.id, result.invitationToken);
      const invitationUrl = result.invitationToken
        ? new URL(`/invitation?token=${encodeURIComponent(result.invitationToken)}`, window.location.origin).toString()
        : "";
      setSuccess({
        registrationId: result.registration.id,
        sgId: result.sgId,
        username: result.username,
        applicantName: values.fullName.trim(),
        proposedRank: values.rank,
        invitationUrl,
        referredBy: sponsor?.name ?? null,
      });
      setValues(emptyValues);
      setDeclaration(false);
      setErrors({});
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          clearInvitationMemory();
          router.replace("/login");
          return;
        }
        if (error.status === 403) setFormError(error.message || "Your account cannot create this Associate registration.");
        else if (error.status === 400) setFormError(error.message || "Please correct the registration details.");
        else if (error.status === 409) setFormError(error.message || "An account with this email already exists.");
        else if (error.code === "SCHEMA_MIGRATION_REQUIRED") setFormError(error.message);
        else setFormError("The registration could not be completed due to a server error. Please try again.");
      } else {
        setFormError("Unable to connect to the server. Please check your connection and try again.");
      }
    } finally {
      processingRef.current = false;
      setProcessing(false);
    }
  }

  async function copyInvitation() {
    if (!success?.invitationUrl || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(success.invitationUrl);
      setCopiedInvitation(true);
      window.setTimeout(() => setCopiedInvitation(false), 1600);
    } catch {
      setSuccessError("The invitation link could not be copied. Select and copy it from the field.");
    }
  }

  const invitationMessage = success?.invitationUrl ? `Set up your Signature Developers account using this link: ${success.invitationUrl}` : "";
  const invitationShares = success?.invitationUrl ? {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(invitationMessage)}`,
    sms: `sms:?body=${encodeURIComponent(invitationMessage)}`,
    email: `mailto:?subject=${encodeURIComponent("Associate Account Setup")}&body=${encodeURIComponent(invitationMessage)}`,
  } : null;

  function renderField(id: AssociateFormKey, label: string, child: ReactNode, options: { required?: boolean; helper?: string; className?: string } = {}) {
    return <FormField id={id} label={label} required={options.required} error={errors[id]} helper={options.helper} className={options.className}>{child}</FormField>;
  }

  if (success) {
    return (
      <section aria-labelledby="associate-registration-success" className="rounded-xl border border-green-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 id="associate-registration-success" className="text-xl font-bold text-green-900">Associate Added Successfully!</h2>
        <p role="status" className="mt-2 text-sm leading-6 text-slate-700">The registration details have been submitted and the approval request has been sent to the Admin.</p>
        <dl className="mt-4 grid gap-3 rounded-lg bg-success-soft p-4 text-sm sm:grid-cols-2">
          <div><dt className="font-semibold text-slate-700">Applicant Name</dt><dd className="mt-1 text-slate-950">{success.applicantName}</dd></div>
          <div><dt className="font-semibold text-slate-700">Proposed Rank</dt><dd className="mt-1 text-slate-950">{success.proposedRank}</dd></div>
          {success.referredBy && <div><dt className="font-semibold text-slate-700">Referred By</dt><dd className="mt-1 text-slate-950">{success.referredBy}</dd></div>}
          <div><dt className="font-semibold text-slate-700">Registration ID</dt><dd className="mt-1 break-all text-slate-950">{success.registrationId}</dd></div>
          <div><dt className="font-semibold text-slate-700">Legacy SG ID (current API)</dt><dd className="mt-1 text-slate-950">{success.sgId}</dd></div>
          {success.username && <div><dt className="font-semibold text-slate-700">Username</dt><dd className="mt-1 text-slate-950">{success.username}</dd></div>}
          <div><dt className="font-semibold text-slate-700">Registration Status</dt><dd className="mt-1 text-amber-800">Pending Approval</dd></div>
        </dl>
        {success.invitationUrl ? <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900">Share Invitation Link for {success.applicantName}</h3>
          <p className="mt-1 text-xs leading-5 text-slate-700">This account setup invitation is separate from your public joining link. The Associate can set a password now and will remain restricted until approval.</p>
          <div className="mt-3 flex min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
            <label className="sr-only" htmlFor="associate-account-invitation">Account setup invitation link</label>
            <input id="associate-account-invitation" readOnly value={success.invitationUrl} className="h-10 min-w-0 flex-1 bg-transparent px-3 text-xs text-slate-800 outline-none sm:text-sm" />
            <button type="button" onClick={() => void copyInvitation()} className="inline-flex h-10 w-11 shrink-0 items-center justify-center bg-blue-600 text-sm font-bold text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-900">{copiedInvitation ? "✓" : "⧉"}</button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            <a href={invitationShares?.whatsapp} target="_blank" rel="noreferrer" className="rounded-lg bg-[#25D366] px-3 py-2 text-white hover:bg-[#1DA851]">WhatsApp</a>
            <a href={invitationShares?.sms} className="rounded-lg bg-[#1877F2] px-3 py-2 text-white hover:bg-[#1668D8]">SMS</a>
            <a href={invitationShares?.email} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 hover:bg-slate-50">Email</a>
          </div>
          {successError && <p role="alert" className="mt-2 text-xs text-red-700">{successError}</p>}
        </div> : <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">The API did not return an account setup invitation. A shareable link cannot be created from this response.</p>}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {sponsor ? <>
            <button type="button" onClick={() => setSuccess(null)} className="min-h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-offset-2">Add Another Associate</button>
            <Link href="/team-tree" className="inline-flex min-h-11 items-center rounded-lg border border-primary px-5 text-sm font-semibold text-primary hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Back to Team</Link>
          </> : <>
            <Link href="/associates/approvals" className="inline-flex min-h-11 items-center rounded-lg border border-primary px-5 text-sm font-semibold text-primary hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Go to Approval Requests</Link>
            <button type="button" onClick={() => setSuccess(null)} className="min-h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-offset-2">Add Another Associate</button>
          </>}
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

"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { ApiError, getAssociateJoiningLink, submitAssociateJoiningLink, type CreateAssociateRegistrationResult, type ValidatedAssociateJoiningLink } from "../lib/api";
import { mockAssociateRanks } from "../lib/associate-form-data";
import { validateAssociateForm, type AssociateFormErrors, type AssociateFormKey, type AssociateFormValues } from "../lib/associate-form-validation";
import FormField from "./associates/FormField";
import FormSection from "./associates/FormSection";
import { Icon } from "./icons";

const states = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"];
const professions = ["Business", "Salaried", "Self-employed", "Professional", "Homemaker", "Retired", "Other"];
const controlClass = "min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-[invalid=true]:border-red-500";
const emptyValues: AssociateFormValues = { fullName: "", mobile: "", email: "", rank: "", dateOfBirth: "", gender: "", maritalStatus: "", profession: "", parentName: "", address: "", city: "", district: "", state: "", pinCode: "", pan: "", aadhaar: "", project: "", plotNumber: "", edc: "", plc: "", plotValue: "", bookingAmount: "", paymentMode: "", transactionId: "" };

type Submitted = { result: CreateAssociateRegistrationResult; name: string; rank: string; sponsor: ValidatedAssociateJoiningLink["sponsor"] };

export default function JoinAssociateForm({ token }: { token: string }) {
  const [link, setLink] = useState<ValidatedAssociateJoiningLink | null>(null);
  const [checking, setChecking] = useState(() => Boolean(token));
  const [values, setValues] = useState<AssociateFormValues>(emptyValues);
  const [declaration, setDeclaration] = useState(false);
  const [errors, setErrors] = useState<AssociateFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<Submitted | null>(null);

  useEffect(() => {
    let active = true;
    if (!token) {
      return () => { active = false; };
    }
    void getAssociateJoiningLink(token).then((result) => {
      if (active) setLink(result);
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof ApiError && cause.status === 400 ? "This joining link is invalid, expired, or revoked." : "We could not validate this joining link. Please try again later.");
    }).finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [token]);

  function update<K extends AssociateFormKey>(key: K, value: AssociateFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setError("");
  }

  function field(key: AssociateFormKey, label: string, type = "text", options: { required?: boolean; className?: string } = {}) {
    const fieldError = errors[key];
    const common = { id: key, name: key, value: values[key], onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => update(key, event.target.value), className: controlClass, "aria-invalid": Boolean(fieldError), "aria-describedby": fieldError ? `${key}-error` : undefined };
    const element = type === "select"
      ? <select {...common}><option value="">Select</option>{(key === "rank" ? (link?.allowedRanks ?? []).map((rank) => mockAssociateRanks.find((item) => item.value === rank)?.label ?? rank) : key === "gender" ? ["Female", "Male", "Non-binary", "Prefer not to say"] : key === "maritalStatus" ? ["Single", "Married", "Divorced", "Widowed"] : key === "profession" ? professions : states).map((item, index) => <option key={key === "rank" ? link?.allowedRanks[index] : item} value={key === "rank" ? link?.allowedRanks[index] : item}>{item}</option>)}</select>
      : <input {...common} type={type} autoComplete="off" />;
    return <FormField key={key} id={key} label={label} required={options.required} error={fieldError} className={options.className}>{element}</FormField>;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!link || submitting) return;
    const nextErrors = validateAssociateForm(values, declaration);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSubmitting(true);
    setError("");
    try {
      const result = await submitAssociateJoiningLink(token, {
        email: values.email.trim(),
        displayName: values.fullName.trim(),
        mobile: `+91${values.mobile.replace(/\D/g, "")}`,
        proposedRank: values.rank,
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
      });
      setSubmitted({ result, name: values.fullName.trim(), rank: values.rank, sponsor: link.sponsor });
      setValues(emptyValues);
      setDeclaration(false);
      setErrors({});
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) setError("An account with this email already exists. Check the email and try again.");
      else if (cause instanceof ApiError && cause.status === 403) setError("This joining link or selected rank is no longer permitted.");
      else if (cause instanceof ApiError && cause.status === 400) setError(cause.message);
      else setError(cause instanceof ApiError ? cause.message : "Unable to submit your registration. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (checking) return <p role="status" className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">Checking joining link…</p>;
  if (!link) return <section className="rounded-xl border border-amber-200 bg-white p-5 sm:p-8"><p className="font-semibold text-amber-950" role="alert">{error || "This joining link is missing its token."}</p><Link href="/login" className="mt-4 inline-flex text-sm font-semibold text-primary underline">Go to Sign In</Link></section>;

  if (submitted) {
    const setupUrl = new URL("/invitation", window.location.origin);
    if (submitted.result.invitationToken) setupUrl.searchParams.set("token", submitted.result.invitationToken);
    return <section className="rounded-xl border border-green-200 bg-white p-5 shadow-sm sm:p-8">
      <div className="text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-green-100 text-3xl text-green-700" aria-hidden="true">✓</span><h2 className="mt-4 text-2xl font-bold text-slate-950">Registration Submitted Successfully!</h2><p className="mt-2 text-sm leading-6 text-slate-600">Your application has been submitted to Signature Developers and is pending approval.</p></div>
      <dl className="mt-6 grid gap-3 rounded-lg bg-blue-50 p-4 text-sm sm:grid-cols-2">
        <div><dt className="font-semibold text-slate-700">Applicant Name</dt><dd className="mt-1 text-slate-950">{submitted.name}</dd></div>
        <div><dt className="font-semibold text-slate-700">Proposed Rank</dt><dd className="mt-1 text-slate-950">{submitted.rank}</dd></div>
        <div><dt className="font-semibold text-slate-700">Referred By</dt><dd className="mt-1 text-slate-950">{submitted.sponsor.displayName} ({submitted.sponsor.rank})</dd></div>
        <div><dt className="font-semibold text-slate-700">Registration ID</dt><dd className="mt-1 break-all text-slate-950">{submitted.result.registration.id}</dd></div>
        <div><dt className="font-semibold text-slate-700">Status</dt><dd className="mt-1 text-amber-800">Pending Approval</dd></div>
      </dl>
      {submitted.result.invitationToken ? <div className="mt-5 rounded-lg border border-blue-200 bg-blue-50 p-4">
        <h3 className="font-semibold text-slate-900">Continue to account setup</h3><p className="mt-1 text-sm text-slate-700">Create a password now. Your CRM access remains restricted until approval.</p>
        <Link href={setupUrl.toString()} className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Continue to Account Setup <Icon name="arrowRight" className="h-4 w-4" /></Link>
      </div> : <p className="mt-5 text-sm text-amber-900" role="alert">The API did not return an account setup invitation. Contact the referring Associate.</p>}
    </section>;
  }

  return <form onSubmit={submit} noValidate className="space-y-4 sm:space-y-5">
    <section className="rounded-xl border border-blue-200 bg-blue-50 p-4 sm:p-5">
      <h2 className="font-bold text-slate-900">Referred By</h2>
      <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-3"><div><dt className="text-slate-600">Associate</dt><dd className="font-semibold text-slate-950">{link.sponsor.displayName}</dd></div><div><dt className="text-slate-600">Associate ID</dt><dd className="font-semibold text-slate-950">{link.sponsor.sgId ?? "—"}</dd></div><div><dt className="text-slate-600">Rank</dt><dd className="font-semibold text-slate-950">{link.sponsor.rank ?? "—"}</dd></div></dl>
    </section>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
    <FormSection title="1. Applicant (Associate) Information" icon="userPlus">
      {field("fullName", "Full Name (as per PAN)", "text", { required: true, className: "lg:col-span-2" })}
      {field("mobile", "Mobile Number", "tel", { required: true, className: "lg:col-span-2" })}
      {field("email", "Email ID", "email", { required: true, className: "lg:col-span-2" })}
      {field("rank", "Proposed Rank", "select", { required: true, className: "lg:col-span-2" })}
    </FormSection>
    <FormSection title="2. Personal Details" icon="team">
      {field("dateOfBirth", "Date of Birth", "date", { required: true })}{field("gender", "Gender", "select", { required: true })}{field("maritalStatus", "Marital Status", "select", { required: true })}{field("profession", "Profession", "select", { required: true })}{field("parentName", "Father's / Spouse's Name", "text", { required: true, className: "sm:col-span-2 lg:col-span-4" })}
    </FormSection>
    <FormSection title="3. Address Details" icon="home">
      {field("address", "Address (Current)", "text", { required: true, className: "sm:col-span-2 lg:col-span-4" })}{field("city", "City / Town", "text", { required: true })}{field("district", "District", "text", { required: true })}{field("state", "State", "select", { required: true })}{field("pinCode", "PIN Code", "text", { required: true })}
    </FormSection>
    <FormSection title="4. ID Proof & Documents" icon="list">
      {field("pan", "PAN Number", "text", { required: true, className: "sm:col-span-1 lg:col-span-2" })}{field("aadhaar", "Aadhaar Number", "text", { required: true, className: "sm:col-span-1 lg:col-span-2" })}
    </FormSection>
    <section className="rounded-xl border border-sidebar/25 bg-white p-4 shadow-sm">
      <label className="flex items-start gap-3 text-sm leading-6 text-slate-800"><input type="checkbox" checked={declaration} onChange={(event) => { setDeclaration(event.target.checked); setErrors((current) => ({ ...current, declaration: undefined })); }} aria-invalid={Boolean(errors.declaration)} className="mt-1 h-5 w-5 shrink-0 accent-primary" /><span>I declare that the information provided is true, complete and correct and agree to follow Signature Developers&apos; policies and code of conduct.<span aria-hidden="true" className="ml-1 text-red-600">*</span></span></label>{errors.declaration && <p role="alert" className="ml-8 mt-1 text-xs text-red-700">{errors.declaration}</p>}
    </section>
    <div className="flex justify-end"><button type="submit" disabled={submitting} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-sidebar px-7 font-bold text-white shadow-sm transition hover:bg-[#12345a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-70 sm:w-auto sm:min-w-64">{submitting ? "Submitting…" : "Submit for Approval"}<Icon name="arrowRight" className="h-5 w-5" /></button></div>
  </form>;
}

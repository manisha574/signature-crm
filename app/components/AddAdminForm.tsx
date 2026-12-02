"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, createAdminAccount } from "../lib/api";

type FieldErrors = Partial<Record<"displayName" | "email" | "password" | "confirmPassword", string>>;
type CreatedAdmin = { email: string; sdId: string | null };

const inputClass = "min-h-12 w-full rounded-control border border-card-border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25";

export default function AddAdminForm() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<CreatedAdmin | null>(null);

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    const trimmedName = displayName.trim();
    const trimmedEmail = email.trim();
    if (trimmedName.length < 2) next.displayName = "Enter a name with at least 2 characters.";
    if (!trimmedEmail) next.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Password is required.";
    else if (password.length < 8) next.password = "Password must be at least 8 characters.";
    if (!confirmPassword) next.confirmPassword = "Please confirm the password.";
    else if (confirmPassword !== password) next.confirmPassword = "Passwords do not match.";
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setCreated(null);
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      const result = await createAdminAccount({
        email: email.trim(),
        displayName: displayName.trim(),
        password,
      });
      const returnedId = result.sd_id ?? result.account?.sd_id ?? null;
      setCreated({ email: email.trim(), sdId: returnedId && /^SD\d{6}$/.test(returnedId) ? returnedId : null });
      setDisplayName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setErrors({});
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          router.replace("/login");
          return;
        }
        if (error.status === 400) setFormError(error.message || "Please check the submitted details.");
        else if (error.status === 403) setFormError("Only a Super Admin can create Admin accounts.");
        else if (error.status === 409) setFormError("An account with this email already exists.");
        else if (error.status === 429) setFormError("Too many requests. Please wait a moment and try again.");
        else setFormError("Something went wrong. Please try again.");
      } else {
        setFormError("Something went wrong. Please check your connection and try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function fieldError(id: keyof FieldErrors) {
    return errors[id] ? <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">{errors[id]}</p> : null;
  }

  if (created) {
    return (
      <div role="status" className="space-y-5">
        <div className="rounded-lg border border-green-200 bg-success-soft p-4 text-sm text-green-900">
          <p className="font-semibold">Admin account created for {created.email}.</p>
          {created.sdId && <p className="mt-1">Admin ID: <span className="font-bold">{created.sdId}</span></p>}
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link href="/" className="inline-flex min-h-11 items-center justify-center rounded-control border border-card-border px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Back to Dashboard</Link>
          <button type="button" onClick={() => setCreated(null)} className="min-h-11 rounded-control bg-primary px-5 text-sm font-semibold text-white hover:bg-blue-700">Add Another Admin</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && <p role="alert" className="rounded-control border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{formError}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="displayName" className="mb-1.5 block text-sm font-semibold text-slate-800">Full Name</label>
          <input id="displayName" name="displayName" autoComplete="name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} aria-invalid={Boolean(errors.displayName)} aria-describedby={errors.displayName ? "displayName-error" : undefined} className={inputClass} />
          {fieldError("displayName")}
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-slate-800">Email Address</label>
          <input id="email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} className={inputClass} />
          {fieldError("email")}
        </div>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-slate-800">Password</label>
          <div className="relative">
            <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "password-error" : "password-help password-error"} className={`${inputClass} pr-20`} />
            <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute inset-y-0 right-2 my-auto min-h-9 rounded px-2 text-xs font-semibold text-primary hover:bg-blue-50">{showPassword ? "Hide" : "Show"}</button>
          </div>
          <p id="password-help" className="mt-1.5 text-xs text-slate-500">Password rules will be applied during API integration.</p>
          {fieldError("password")}
        </div>
        <div>
          <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-semibold text-slate-800">Confirm Password</label>
          <div className="relative">
            <input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} aria-invalid={Boolean(errors.confirmPassword)} aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined} className={`${inputClass} pr-20`} />
            <button type="button" onClick={() => setShowConfirmPassword((value) => !value)} aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"} className="absolute inset-y-0 right-2 my-auto min-h-9 rounded px-2 text-xs font-semibold text-primary hover:bg-blue-50">{showConfirmPassword ? "Hide" : "Show"}</button>
          </div>
          {fieldError("confirmPassword")}
        </div>
      </div>
      <div className="flex flex-col-reverse gap-3 border-t border-card-border pt-4 sm:flex-row sm:justify-end">
        <Link href="/" className="inline-flex min-h-11 items-center justify-center rounded-control border border-card-border px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</Link>
        <button type="submit" disabled={submitting} className="min-h-11 rounded-control bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60">
          {submitting ? "Creating Admin…" : "Create Admin Account"}
        </button>
      </div>
    </form>
  );
}

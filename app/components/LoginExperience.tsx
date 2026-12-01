"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import Logo from "./Logo";
import RolePreview from "./RolePreview";
import type { DashboardRole } from "../lib/dashboards/types";

type LoginIconName = "home" | "layers" | "leaf" | "people" | "user" | "lock" | "eye" | "eyeOff" | "arrow";

function LoginIcon({ name, className = "h-5 w-5" }: { name: LoginIconName; className?: string }) {
  const props = { className, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const, focusable: false as const };
  switch (name) {
    case "home": return <svg {...props}><path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7" /></svg>;
    case "layers": return <svg {...props}><path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5" /></svg>;
    case "leaf": return <svg {...props}><path d="M20 4c-8 0-14 3-14 10a6 6 0 0 0 6 6c7 0 10-7 8-16Z" /><path d="M4 21c3-6 7-9 13-12" /></svg>;
    case "people": return <svg {...props}><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.6V20" /></svg>;
    case "user": return <svg {...props}><circle cx="12" cy="8" r="4" /><path d="M4 21v-1a8 8 0 0 1 16 0v1" /></svg>;
    case "lock": return <svg {...props}><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3" /></svg>;
    case "eye": return <svg {...props}><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></svg>;
    case "eyeOff": return <svg {...props}><path d="m3 3 18 18M10.6 6.2A11 11 0 0 1 12 6c6.5 0 10 6 10 6a15 15 0 0 1-3 3.7M6.2 6.3C3.5 8 2 12 2 12s3.5 6 10 6c1.5 0 2.8-.3 4-.8" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>;
    case "arrow": return <svg {...props}><path d="M4 12h15m-6-6 6 6-6 6" /></svg>;
  }
}

const brandValues: { icon: LoginIconName; label: string }[] = [
  { icon: "home", label: "Thoughtful\nArchitecture" },
  { icon: "layers", label: "Enduring\nCraft" },
  { icon: "leaf", label: "Sustainable\nCommunities" },
  { icon: "people", label: "People-First\nApproach" },
];

function BrandMark() {
  return (
    <div aria-label="Signature Group" className="flex items-center justify-center gap-3 text-[#332a22]">
      <svg aria-hidden="true" viewBox="0 0 34 58" className="h-12 w-7 shrink-0 text-[#92703a]">
        <path d="M25 5c-13 0-18 8-18 17 0 8 5 12 12 15 7 3 10 6 10 11 0 6-5 9-13 9-5 0-9-1-13-4" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M17 2c-7 7-9 12-9 20 0 10 5 15 12 19 5 3 8 6 8 11" fill="none" stroke="currentColor" strokeWidth="1" opacity=".6" />
      </svg>
      <div className="text-center">
        <div className="font-serif text-[29px] leading-none tracking-[.06em] sm:text-[33px]">SIGNATURE</div>
        <div className="mt-1 flex items-center justify-center gap-2 text-[11px] font-medium tracking-[.48em] sm:text-[12px]">
          <span className="h-px w-8 bg-[#ad843c]" />GROUP<span className="h-px w-8 bg-[#ad843c]" />
        </div>
      </div>
    </div>
  );
}

function ArchitectureLineArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 430 150" fill="none" className="pointer-events-none absolute bottom-0 right-0 block h-[88px] w-full max-w-[360px] text-[#ad956c]/20 sm:h-36 sm:w-[min(55%,430px)] md:h-36 md:max-w-none md:text-[#ad956c]/25">
      <path d="M8 138h414M42 138V92l66-40 73 40v46M70 138v-29h34v29M121 138V70l75-46 83 46v68M147 138V92h42v46m28 0V87h34v51m24 0V99l36-22 37 22v39m-56-38h40m-20 0v38M108 52V32l37-21 38 21v19M128 138v-20h28v20" stroke="currentColor" strokeWidth="1.3" />
      <path d="M350 138c-6-21 0-35 15-42 14 11 18 24 12 42m-16-22 20 13m-52 9c-3-14 1-23 11-28 10 8 12 17 8 28M50 138c-4-16 0-28 12-34 12 9 14 21 9 34m-13-19 17 11" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function PropertyStory() {
  return (
    <section className="relative hidden min-h-svh flex-col overflow-hidden md:flex">
      <Image src="/login-residence.png" alt="Contemporary luxury residence surrounded by a landscaped garden" fill priority sizes="(max-width: 1279px) 45vw, 50vw" className="object-cover object-center" />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(248,243,235,.78)_0%,rgba(248,243,235,.18)_40%,transparent_62%),linear-gradient(0deg,rgba(30,24,19,.78)_0%,rgba(30,24,19,.2)_26%,transparent_55%)]" />
      <div className="relative z-10 px-6 pt-6 text-[#30271f] sm:px-10 sm:pt-9 lg:px-16 lg:pt-14">
        <span className="mb-3 block h-[2px] w-16 bg-[#ad843c]" />
        <h1 className="max-w-[560px] font-serif text-[30px] leading-[1.08] tracking-[-.025em] sm:text-[38px] lg:text-[clamp(2.6rem,4.1vw,4.25rem)]">
          Thoughtful Living,<br />Enduring Value
        </h1>
        <p className="mt-4 text-[9px] font-semibold tracking-[.19em] text-[#433a32] sm:text-[11px] sm:tracking-[.23em] lg:text-xs">
          CONTEMPORARY HOMES <span className="px-1.5 text-[#9d783b]">|</span> SUSTAINABLE COMMUNITIES
        </p>
      </div>
      <ul className="relative z-10 mt-auto grid grid-cols-4 gap-1 px-3 pb-5 pt-12 text-white sm:gap-2 sm:px-6 sm:pb-7 md:px-5 lg:px-8 lg:pb-9">
        {brandValues.map((value) => (
          <li key={value.label} className="flex min-w-0 flex-col items-center gap-2 border-r border-white/30 px-1 text-center last:border-r-0 sm:px-2">
            <LoginIcon name={value.icon} className="h-6 w-6 sm:h-8 sm:w-8" />
            <span className="whitespace-pre-line text-[9px] leading-[1.3] sm:text-xs lg:text-sm">{value.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SignInForm() {
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const [errors, setErrors] = useState<{ identity?: string; password?: string }>({});
  const [message, setMessage] = useState("");

  function openRecovery() {
    setRecoveryMode(true);
    setMessage("");
    setErrors({});
  }

  function backToLogin() {
    setRecoveryMode(false);
    setMessage("");
    setErrors({});
  }

  async function handleRecovery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const email = identity.trim();

    if (!email) {
      setMessage("Enter your email address.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setMessage("Enter a valid email address.");
      return;
    }

    setRecoveryLoading(true);

    try {
      const response = await fetch("/api/v1/auth/password-recovery", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const errorMessage = result.error;
        setMessage(
          typeof errorMessage === "string"
            ? errorMessage
            : typeof errorMessage?.message === "string"
              ? errorMessage.message
              : "Unable to process your request."
        );
        return;
      }

      setMessage(
        "If an account exists with this email, a password recovery link has been sent."
      );
    } catch {
      setMessage("Unable to connect to the server. Please try again.");
    } finally {
      setRecoveryLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = {
      identity: identity.trim()
        ? undefined
        : "Enter your Associate ID, email or mobile number.",
      password: password ? undefined : "Enter your password.",
    };

    setErrors(nextErrors);
    setMessage("");

    if (nextErrors.identity || nextErrors.password) return;

    setLoading(true);

    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          identifier: identity.trim(),
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const errorMessage = result.error;
        setMessage(
          typeof errorMessage === "string"
            ? errorMessage
            : typeof errorMessage?.message === "string"
              ? errorMessage.message
              : "Invalid credentials or unable to sign in."
        );
        return;
      }

      // Keep auth completion as a full page navigation so the server reads the new Supabase cookies.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/";
    } catch {
      setMessage("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-svh items-start justify-center overflow-hidden bg-[#f8f3ea] px-5 pb-28 pt-6 sm:px-8 sm:pt-8 md:min-h-svh md:items-center md:bg-[#f8f4ee] md:px-8 md:py-10 md:pb-10 lg:px-12 xl:px-16">
      <div className="relative z-10 w-full max-w-[360px] md:max-w-[438px]">
        <div className="mb-6 flex justify-center md:mb-8 lg:mb-10">
          <div className="w-[140px] rounded-[2px] bg-white md:hidden"><Logo priority /></div>
          <div className="hidden md:block"><BrandMark /></div>
        </div>

        <header className="mb-6 md:mb-7">
          <h2 className="font-serif text-[34px] leading-tight tracking-[-.025em] text-[#382e25] sm:text-[38px] md:text-[44px]">
            {recoveryMode ? "Reset Password" : "Welcome Back"}
          </h2>
          <p className="mt-2 text-base text-[#77716b] sm:text-lg">
            {recoveryMode
              ? "Enter your email to receive a recovery link"
              : "Sign in to your Signature account"}
          </p>
          <span aria-hidden="true" className="mt-4 block h-[3px] w-14 bg-[#ad843c] md:mt-5 md:w-16" />
        </header>

        {recoveryMode ? (
          <form onSubmit={handleRecovery} noValidate className="space-y-4 md:space-y-5">
            <div>
              <label htmlFor="recovery-email" className="mb-2 block text-sm font-semibold text-[#282522]">
                Email Address
              </label>
              <div className="flex h-[50px] items-center rounded-md border border-[#ded8d0] bg-white/65 px-2.5 transition-colors focus-within:border-[#a58249] focus-within:ring-2 focus-within:ring-[#a58249]/15 md:h-[52px] md:px-3.5">
                <LoginIcon name="user" className="h-5 w-5 shrink-0 text-[#625e59]" />
                <input
                  id="recovery-email"
                  name="recovery-email"
                  type="email"
                  value={identity}
                  onChange={(event) => {
                    setIdentity(event.target.value);
                    setMessage("");
                  }}
                  autoComplete="email"
                  placeholder="Enter your registered email"
                  className="h-full min-w-0 flex-1 bg-transparent px-2 text-[12px] text-[#2d2a27] outline-none placeholder:text-[#96918b] sm:px-3 sm:text-sm md:text-[15px]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={recoveryLoading}
              className="group flex h-14 w-full items-center justify-center gap-3 rounded-md border-b-[3px] border-[#a8803e] bg-[#373330] px-5 text-base font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#282522] hover:shadow-md focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-75 md:h-[58px] md:text-lg"
            >
              {recoveryLoading ? "Sending Recovery Link…" : "Send Recovery Link"}
            </button>

            {message && (
              <p role="status" className="rounded-md border border-[#dfd5c6] bg-white/70 px-3 py-2.5 text-center text-sm text-[#5b5145]">
                {message}
              </p>
            )}

            <button
              type="button"
              onClick={backToLogin}
              className="flex w-full items-center justify-center gap-2 pt-2 text-sm font-semibold text-[#69512d] transition-colors hover:text-[#3a2e1d]"
            >
              <span aria-hidden="true">←</span>
              Back to Sign In
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4 md:space-y-5">
            <div>
              <label htmlFor="associate-id" className="mb-2 block text-sm font-semibold text-[#282522]">
                Associate ID / Email / Mobile Number
              </label>
              <div className={`flex h-[50px] items-center rounded-md border bg-white/65 px-2.5 transition-colors focus-within:border-[#a58249] focus-within:ring-2 focus-within:ring-[#a58249]/15 md:h-[52px] md:px-3.5 ${errors.identity ? "border-red-400" : "border-[#ded8d0]"}`}>
                <LoginIcon name="user" className="h-5 w-5 shrink-0 text-[#625e59]" />
                <input
                  id="associate-id"
                  name="identity"
                  value={identity}
                  onChange={(event) => {
                    setIdentity(event.target.value);
                    setErrors((current) => ({ ...current, identity: undefined }));
                    setMessage("");
                  }}
                  autoComplete="username"
                  placeholder="Associate ID / Email / Mobile Number"
                  aria-invalid={Boolean(errors.identity)}
                  aria-describedby={errors.identity ? "identity-error" : undefined}
                  className="h-full min-w-0 flex-1 bg-transparent px-2 text-[12px] text-[#2d2a27] outline-none placeholder:text-[#96918b] sm:px-3 sm:text-sm md:text-[15px]"
                />
              </div>
              {errors.identity && <p id="identity-error" className="mt-1.5 text-xs font-medium text-red-700">{errors.identity}</p>}
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#282522]">
                Password
              </label>
              <div className={`flex h-[50px] items-center rounded-md border bg-white/65 px-2.5 transition-colors focus-within:border-[#a58249] focus-within:ring-2 focus-within:ring-[#a58249]/15 md:h-[52px] md:px-3.5 ${errors.password ? "border-red-400" : "border-[#ded8d0]"}`}>
                <LoginIcon name="lock" className="h-5 w-5 shrink-0 text-[#625e59]" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setErrors((current) => ({ ...current, password: undefined }));
                    setMessage("");
                  }}
                  autoComplete="current-password"
                  placeholder="Password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  className="h-full min-w-0 flex-1 bg-transparent px-2 text-sm text-[#2d2a27] outline-none placeholder:text-[#96918b] sm:px-3 sm:text-[15px]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="rounded p-1.5 text-[#5e5953] transition-colors hover:text-[#29241e] focus-visible:outline-offset-1"
                >
                  <LoginIcon name={showPassword ? "eyeOff" : "eye"} className="h-5 w-5" />
                </button>
              </div>
              {errors.password && <p id="password-error" className="mt-1.5 text-xs font-medium text-red-700">{errors.password}</p>}
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5 text-[13px] sm:gap-3 sm:text-sm">
              <label className="flex cursor-pointer items-center gap-2 whitespace-nowrap text-[#38342f]">
                <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="h-[18px] w-[18px] accent-[#3e3934]" />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={openRecovery}
                className="whitespace-nowrap font-semibold text-[#69512d] underline decoration-[#9f7e49] underline-offset-4 transition-colors hover:text-[#3a2e1d]"
              >
                Forgot Password?
              </button>
            </div>

            <button type="submit" disabled={loading} className="group flex h-14 w-full items-center justify-center gap-3 rounded-md border-b-[3px] border-[#a8803e] bg-[#373330] px-5 text-base font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#282522] hover:shadow-md focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-75 md:h-[58px] md:text-lg">
              <span>{loading ? "Signing In…" : "Sign In"}</span>
              {!loading && <LoginIcon name="arrow" className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />}
            </button>

            {message && <p role="status" className="rounded-md border border-[#dfd5c6] bg-white/70 px-3 py-2.5 text-center text-sm text-[#5b5145]">{message}</p>}
          </form>
        )}

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-[11px] font-medium tracking-[.015em] text-[#77716b] sm:text-xs md:mt-8 md:text-sm">
          <LoginIcon name="lock" className="h-4 w-4 shrink-0" />
          Secure access to Signature Developers CRM
        </p>
      </div>
      <ArchitectureLineArt />
    </div>
  );
}

export default function LoginExperience({ role }: { role: DashboardRole }) {
  return (
    <main className="min-h-svh overflow-x-clip bg-[#f8f3ea] text-[#282522] md:bg-[#f8f4ee]">
      <div className="grid min-h-svh grid-cols-1 md:grid-cols-[0.9fr_1.1fr]">
        <PropertyStory />
        <SignInForm />
      </div>
      <RolePreview role={role} navigateToDashboard />
    </main>
  );
}

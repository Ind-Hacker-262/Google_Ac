"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  AtSign,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Loader2,
  User,
  UserPlus,
} from "lucide-react";
import {
  EMAIL_DOMAIN,
  normalizeCollegeId,
  validateSubmission,
  type ValidationErrors,
} from "@/lib/excel-schema";

interface SubmittedResult {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
}

export function AccountRequestForm() {
  const [fullName, setFullName] = useState("");
  const [collegeId, setCollegeId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedResult | null>(null);

  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const cleanCollegeId = normalizeCollegeId(collegeId);
  const emailPreview = cleanCollegeId
    ? `${cleanCollegeId}@${EMAIL_DOMAIN}`
    : `yourid@${EMAIL_DOMAIN}`;

  function validateField(field: keyof ValidationErrors) {
    const result = validateSubmission({ fullName, collegeId, password });
    setErrors((prev) => ({
      ...prev,
      [field]: result.errors[field],
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);

    const validation = validateSubmission({ fullName, collegeId, password });
    if (!validation.valid) {
      setErrors(validation.errors);
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, collegeId, password }),
      });
      const data = (await res.json()) as {
        error?: string;
        errors?: ValidationErrors;
        submission?: SubmittedResult;
      };

      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setServerError(data.error || "Unable to submit your request.");
        requestAnimationFrame(() => errorSummaryRef.current?.focus());
        return;
      }

      if (data.submission) {
        setSubmitted(data.submission);
        setFullName("");
        setCollegeId("");
        setPassword("");
      }
    } catch {
      setServerError("Network error while submitting. Please check your connection and try again.");
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div
        className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8"
        role="status"
        aria-live="polite"
      >
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>

        <h2 className="text-xl font-semibold text-emerald-950">
          Account Details Recorded
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Your Google Workspace provisioning entry has been saved for the administrator batch upload.
        </p>

        <dl className="mt-6 space-y-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm">
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
            <dt className="font-medium text-emerald-900">Full Name (First Name)</dt>
            <dd className="font-semibold text-slate-900">{submitted.fullName}</dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
            <dt className="font-medium text-emerald-900">Google Email</dt>
            <dd className="font-mono text-xs font-semibold text-emerald-900 sm:text-sm">
              {submitted.email}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
            <dt className="font-medium text-emerald-900">First Login Requirement</dt>
            <dd className="text-slate-700">Password change required on sign-in</dd>
          </div>
        </dl>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>
            Remember the temporary password you entered. When you sign in to Google Workspace for the first time, you will be prompted to change your password.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSubmitted(null)}
          className="mt-6 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Submit Another Account
        </button>
      </div>
    );
  }

  const errorEntries = Object.entries(errors).filter(([, msg]) => Boolean(msg)) as [
    keyof ValidationErrors,
    string,
  ][];
  const hasErrorSummary = Boolean(serverError) || errorEntries.length > 0;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-[#d5e5da] bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-emerald-950">
          New Account Registration
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Enter your details below to generate your institutional Google Workspace account.
        </p>
      </div>

      {hasErrorSummary && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 focus:outline-none focus:ring-2 focus:ring-red-600"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                {serverError || "Please check the following fields:"}
              </p>
              {errorEntries.length > 0 && (
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs">
                  {errorEntries.map(([field, message]) => (
                    <li key={field}>
                      <a
                        href={`#${field}`}
                        className="underline hover:text-red-700 focus-visible:outline-2"
                      >
                        {message}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="space-y-5">
        {/* Full Name */}
        <div>
          <label
            htmlFor="fullName"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-emerald-950"
          >
            <User className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            placeholder="e.g., Ananya Sharma"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
            }}
            onBlur={() => validateField("fullName")}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "fullName-error fullName-hint" : "fullName-hint"}
            className={`min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
              errors.fullName
                ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                : "border-slate-300 focus:border-emerald-700 focus:ring-emerald-200"
            }`}
          />
          <p id="fullName-hint" className="mt-1.5 text-xs text-slate-500">
            Recorded in the First Name field; Last Name is automatically set to the institution name.
          </p>
          {errors.fullName && (
            <p id="fullName-error" className="mt-1 text-xs font-medium text-red-700">
              {errors.fullName}
            </p>
          )}
        </div>

        {/* College ID -> @sdmayurbangalore.in */}
        <div>
          <label
            htmlFor="collegeId"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-emerald-950"
          >
            <AtSign className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            College ID <span className="text-red-600">*</span>
          </label>
          <div
            className={`flex min-h-[44px] w-full items-stretch overflow-hidden rounded-xl border bg-white transition-colors focus-within:ring-2 ${
              errors.collegeId
                ? "border-red-400 focus-within:border-red-500 focus-within:ring-red-200"
                : "border-slate-300 focus-within:border-emerald-700 focus-within:ring-emerald-200"
            }`}
          >
            <input
              id="collegeId"
              name="collegeId"
              type="text"
              required
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="e.g., 24sdm104"
              value={collegeId}
              onChange={(e) => {
                setCollegeId(e.target.value);
                if (errors.collegeId) setErrors((prev) => ({ ...prev, collegeId: undefined }));
              }}
              onBlur={() => validateField("collegeId")}
              aria-invalid={Boolean(errors.collegeId)}
              aria-describedby={
                errors.collegeId ? "collegeId-error collegeId-preview" : "collegeId-preview"
              }
              className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <span className="inline-flex shrink-0 items-center border-l border-slate-200 bg-emerald-50/80 px-3 font-mono text-xs font-medium text-emerald-900 sm:text-sm">
              @{EMAIL_DOMAIN}
            </span>
          </div>

          <div
            id="collegeId-preview"
            className="mt-2 flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600"
          >
            <span>Institutional email:</span>
            <code className="font-mono font-semibold text-emerald-900 break-all">
              {emailPreview}
            </code>
          </div>

          {errors.collegeId && (
            <p id="collegeId-error" className="mt-1 text-xs font-medium text-red-700">
              {errors.collegeId}
            </p>
          )}
        </div>

        {/* Temporary Password */}
        <div>
          <label
            htmlFor="password"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-emerald-950"
          >
            <KeyRound className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            Temporary Password <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              onBlur={() => validateField("password")}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "password-error password-note" : "password-note"
              }
              className={`min-h-[44px] w-full rounded-xl border bg-white py-2.5 pl-3.5 pr-12 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                errors.password
                  ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                  : "border-slate-300 focus:border-emerald-700 focus:ring-emerald-200"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide temporary password" : "Show temporary password"}
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {errors.password && (
            <p id="password-error" className="mt-1.5 text-xs font-medium text-red-700">
              {errors.password}
            </p>
          )}

          <div
            id="password-note"
            className="mt-2.5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-xs leading-relaxed text-amber-950"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <p>
              <span className="font-semibold">Note — Temporary Password:</span> At the time of
              login, you will be prompted to change your password.
            </p>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-7 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-65"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Saving Account Details...
          </>
        ) : (
          <>
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Submit Account Request
          </>
        )}
      </button>
    </form>
  );
}

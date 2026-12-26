"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  Loader2,
  Lock,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";

interface DeveloperEntry {
  id: string;
  fullName: string;
  collegeId: string;
  email: string;
  createdAt: string;
}

interface DeveloperModalProps {
  open: boolean;
  onClose: () => void;
}

export function DeveloperModal({ open, onClose }: DeveloperModalProps) {
  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [downloading, setDownloading] = useState<"xlsx" | "csv" | null>(null);
  const [clearing, setClearing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [unlocked, setUnlocked] = useState(false);
  const [entries, setEntries] = useState<DeveloperEntry[]>([]);
  const [storageMode, setStorageMode] = useState<string>("local-file");

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  async function handleUnlock(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!passcode) {
      setError("Enter the developer passcode.");
      return;
    }

    setVerifying(true);
    try {
      const res = await fetch("/api/developer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as {
        error?: string;
        entries?: DeveloperEntry[];
        storageMode?: string;
      };
      if (!res.ok) {
        setError(data.error || "Invalid passcode.");
        return;
      }
      setEntries(data.entries || []);
      setStorageMode(data.storageMode || "local-file");
      setUnlocked(true);
    } catch {
      setError("Unable to verify passcode right now.");
    } finally {
      setVerifying(false);
    }
  }

  async function handleDownload(format: "xlsx" | "csv") {
    setError(null);
    setDownloading(format);
    try {
      const res = await fetch("/api/developer/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode, format }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        setError(errData.error || "Download failed.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download =
        format === "csv"
          ? "SDMIAH_Google_Workspace_Users.csv"
          : "SDMIAH_Google_Workspace_Users.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      setError("Network error while downloading file.");
    } finally {
      setDownloading(null);
    }
  }

  async function handleClear() {
    setError(null);
    setClearing(true);
    try {
      const res = await fetch("/api/developer", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to clear queued entries.");
        return;
      }
      setEntries([]);
      setConfirmClear(false);
    } catch {
      setError("Network error while clearing entries.");
    } finally {
      setClearing(false);
    }
  }

  function handleClose() {
    setUnlocked(false);
    setPasscode("");
    setConfirmClear(false);
    setError(null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="developer-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="w-full max-w-xl rounded-2xl border border-emerald-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-900">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 id="developer-modal-title" className="text-base font-semibold text-emerald-950">
                Developer Download Portal
              </h2>
              <p className="text-xs text-slate-500">
                Authorized export for Darshan Rao (Sysadmin SDMIAH)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close developer modal"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-emerald-700"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          {!unlocked ? (
            <form onSubmit={handleUnlock} className="space-y-4">
              <p className="text-sm text-slate-600">
                Enter the developer passcode to inspect recorded user submissions and download the Google Workspace Excel or CSV sheet.
              </p>

              <div>
                <label
                  htmlFor="developer-passcode"
                  className="mb-1.5 block text-sm font-semibold text-emerald-950"
                >
                  Developer Passcode
                </label>
                <div className="relative">
                  <input
                    ref={inputRef}
                    id="developer-passcode"
                    type={showPasscode ? "text" : "password"}
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Enter passcode"
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-12 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((prev) => !prev)}
                    aria-label={showPasscode ? "Hide passcode" : "Show passcode"}
                    className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                  >
                    {showPasscode ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {error && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                    {error}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={verifying}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-emerald-900 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-65"
                >
                  {verifying ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      Unlock Export
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">
                    Total Queued Accounts
                  </p>
                  <p className="text-2xl font-bold text-emerald-950">{entries.length}</p>
                </div>
                <span className="inline-flex items-center rounded-full border border-emerald-300 bg-white px-3 py-1 text-xs font-medium text-emerald-900">
                  Storage:{" "}
                  {storageMode === "redis"
                    ? "Cloud Redis (Persistent)"
                    : storageMode === "ephemeral-tmp"
                      ? "Temporary Serverless (/tmp)"
                      : "Local JSON File"}
                </span>
              </div>

              {storageMode === "ephemeral-tmp" && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                  <p>
                    <span className="font-semibold">Cloud database not connected yet:</span> Add{" "}
                    <code className="font-mono">UPSTASH_REDIS_REST_URL</code> and{" "}
                    <code className="font-mono">UPSTASH_REDIS_REST_TOKEN</code> (via Vercel Marketplace Redis) so submissions from all users persist permanently across Vercel instances.
                  </p>
                </div>
              )}

              {entries.length > 0 ? (
                <div className="max-h-56 overflow-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-slate-50 text-slate-600">
                      <tr className="border-b border-slate-200">
                        <th className="px-3 py-2 font-semibold">#</th>
                        <th className="px-3 py-2 font-semibold">Full Name</th>
                        <th className="px-3 py-2 font-semibold">Email Address</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {entries.map((entry, idx) => (
                        <tr key={entry.id} className="hover:bg-slate-50/70">
                          <td className="px-3 py-2 text-slate-500">{idx + 1}</td>
                          <td className="px-3 py-2 font-medium text-slate-900">
                            {entry.fullName}
                          </td>
                          <td className="px-3 py-2 font-mono text-emerald-900">
                            {entry.email}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                  No account submissions recorded yet.
                </div>
              )}

              {error && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={downloading !== null}
                  onClick={() => handleDownload("xlsx")}
                  className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-65"
                >
                  {downloading === "xlsx" ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  )}
                  Download Excel (.xlsx)
                </button>

                <button
                  type="button"
                  disabled={downloading !== null}
                  onClick={() => handleDownload("csv")}
                  className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-800 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-50 disabled:opacity-65"
                >
                  {downloading === "csv" ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  )}
                  Download Google CSV (.csv)
                </button>
              </div>

              {entries.length > 0 && (
                <div className="rounded-xl border border-red-200 bg-red-50/60 p-3">
                  {!confirmClear ? (
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs text-red-900">
                        Done uploading this batch to Google Workspace?
                      </p>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(true)}
                        className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Clear Excel
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-red-900">
                        Permanently clear all {entries.length} queued accounts?
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={clearing}
                          onClick={() => setConfirmClear(false)}
                          className="min-h-[36px] cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={clearing}
                          onClick={handleClear}
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg bg-red-700 px-3 py-1 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-65"
                        >
                          {clearing ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          Confirm Clear
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Formatted with all 28 Google Workspace Bulk Upload columns.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

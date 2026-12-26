"use client";

import { useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { AccountRequestForm } from "./AccountRequestForm";
import { DeveloperModal } from "./DeveloperModal";

export function PortalShell() {
  const [devModalOpen, setDevModalOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[radial-gradient(ellipse_at_top,_#e6f4ea_0%,_#f3f8f4_55%,_#f8faf8_100%)]">
      {/* Top Institutional Header */}
      <header className="sticky top-0 z-30 border-b border-emerald-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-100 bg-white p-1 shadow-xs sm:h-14 sm:w-14">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/sdm-logo.png"
                alt="SDM Institute of Ayurveda & Hospital Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-tight text-emerald-950 sm:text-lg">
                SDM Institute of Ayurveda &amp; Hospital
              </h1>
              <p className="truncate text-xs font-medium text-emerald-800/85 sm:text-sm">
                Bengaluru &bull; Google Workspace Account Portal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDevModalOpen(true)}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-emerald-800/25 bg-emerald-50/80 px-3.5 py-2 text-xs font-semibold text-emerald-950 transition-colors hover:border-emerald-800/40 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:px-4 sm:text-sm"
          >
            <Lock className="h-4 w-4 text-emerald-800" aria-hidden="true" />
            <span className="hidden sm:inline">Developer Download</span>
            <span className="sm:hidden">Admin</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Institutional Context & Account Defaults */}
          <section className="space-y-6 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/70 bg-emerald-100/70 px-3.5 py-1 text-xs font-semibold text-emerald-950">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-800" aria-hidden="true" />
              Official Institutional Provisioning
            </div>

            <div>
              <h2 className="text-2xl font-bold tracking-tight text-emerald-950 sm:text-3xl">
                Create Your College Google Account
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Submit your name, College ID, and temporary password to be included in the official{" "}
                <span className="font-semibold text-emerald-900">@sdmayurbangalore.in</span>{" "}
                Google Workspace directory.
              </p>
            </div>

            <div className="rounded-2xl border border-[#d5e5da] bg-white/85 p-5 shadow-xs">
              <h3 className="text-sm font-semibold text-emerald-950">
                How Provisioning Works
              </h3>
              <ol className="mt-3.5 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-900 text-xs font-bold text-white">
                    1
                  </span>
                  <span>
                    Your <strong className="font-semibold text-slate-900">Full Name</strong> is mapped to First Name, and Last Name is automatically set to{" "}
                    <span className="font-medium text-emerald-900">
                      SDM Institute of Ayurveda &amp; Hospital, Bangaluru
                    </span>.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-900 text-xs font-bold text-white">
                    2
                  </span>
                  <span>
                    Your College ID automatically forms{" "}
                    <code className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-xs font-semibold text-emerald-900">
                      collegeid@sdmayurbangalore.in
                    </code>.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-900 text-xs font-bold text-white">
                    3
                  </span>
                  <span>
                    The password you enter is a <strong className="font-semibold text-slate-900">temporary password</strong>; Google will prompt you to change it on your first login.
                  </span>
                </li>
              </ol>
            </div>

            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-950 p-5 text-emerald-50 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-lime-300">
                Google Workspace Directory Policy
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-emerald-900/60 p-2.5">
                  <dt className="text-emerald-200/80">Org Unit Path</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-white">/</dd>
                </div>
                <div className="rounded-lg bg-emerald-900/60 p-2.5">
                  <dt className="text-emerald-200/80">Next Sign-In Reset</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-lime-300">TRUE</dd>
                </div>
                <div className="rounded-lg bg-emerald-900/60 p-2.5">
                  <dt className="text-emerald-200/80">Advanced Protection</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-white">FALSE</dd>
                </div>
                <div className="rounded-lg bg-emerald-900/60 p-2.5">
                  <dt className="text-emerald-200/80">Email Domain</dt>
                  <dd className="mt-0.5 truncate font-mono font-semibold text-white">
                    sdmayurbangalore.in
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Main Input Form */}
          <section className="lg:col-span-7">
            <AccountRequestForm />
          </section>
        </div>
      </main>

      {/* Footer with Developer Credit */}
      <footer className="border-t border-emerald-200/70 bg-white/80">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-600 sm:flex-row sm:px-6">
          <p className="font-medium text-emerald-950">
            SDM Institute of Ayurveda &amp; Hospital, Bengaluru
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span>
              Developed by{" "}
              <strong className="font-semibold text-emerald-950">
                Darshan Rao (Sysadmin SDMIAH)
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              |
            </span>
            <button
              type="button"
              onClick={() => setDevModalOpen(true)}
              className="cursor-pointer font-semibold text-emerald-800 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
              Developer Download
            </button>
          </div>
        </div>
      </footer>

      <DeveloperModal open={devModalOpen} onClose={() => setDevModalOpen(false)} />
    </div>
  );
}

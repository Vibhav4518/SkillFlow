"use client";

import Link from "next/link";
import { Shield, Lock, Database, Eye, ArrowLeft } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen py-14" style={{ backgroundColor: "var(--color-bg)" }}>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2410C] hover:underline mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>
          <span className="inline-block rounded-full bg-[#FFF7ED] border border-[#FDBA74] px-3.5 py-1 text-xs font-bold text-[#C2410C] mb-3">
            Legal &amp; Compliance
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1F2937]">
            Privacy Policy
          </h1>
          <p className="text-sm text-[#57534E] mt-2">
            Last updated: December 2026 &bull; SkillFlow Technologies
          </p>
        </div>

        <div className="rounded-3xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 shadow-sm space-y-8 text-sm leading-relaxed text-[#334155]">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1F2937] flex items-center gap-2">
              <Database className="h-5 w-5 text-[#C2410C]" /> 1. Information We Collect
            </h2>
            <p>
              SkillFlow collects account details you directly provide when registering or managing your profile, including full name, email address, phone number, career preferences, skills, education history, work experience, uploaded PDF resumes, and employer organization credentials.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1F2937] flex items-center gap-2">
              <Eye className="h-5 w-5 text-[#C2410C]" /> 2. How We Use Your Data
            </h2>
            <p>
              Your profile and application records are used strictly to match candidates with verified job opportunities, facilitate employer application review pipelines, deliver real-time status notifications, and maintain audit integrity across the platform.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1F2937] flex items-center gap-2">
              <Lock className="h-5 w-5 text-[#C2410C]" /> 3. Sharing &amp; Tenant Isolation
            </h2>
            <p>
              Candidate resumes and cover letters submitted for an application are visible only to authorized recruiters belonging to that job&apos;s verified company and platform administrators. Employers cannot view other employers&apos; private applicants or job drafts.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1F2937] flex items-center gap-2">
              <Shield className="h-5 w-5 text-[#C2410C]" /> 4. Cookies, Retention &amp; Rights
            </h2>
            <p>
              SkillFlow uses secure HttpOnly refresh cookies and short-lived access tokens to keep your session protected. You can update or remove your profile entries, withdraw applications, delete uploaded resumes, or request account assistance anytime via{" "}
              <Link href="/settings" className="font-semibold text-[#C2410C] hover:underline">
                Account Settings
              </Link>{" "}
              or{" "}
              <Link href="/contact" className="font-semibold text-[#C2410C] hover:underline">
                Contact &amp; Support
              </Link>.
            </p>
          </section>
        </div>

        <div className="flex flex-wrap gap-4 text-xs font-semibold">
          <Link href="/terms" className="text-[#C2410C] hover:underline">Read Terms of Service →</Link>
          <Link href="/security" className="text-[#C2410C] hover:underline">View Platform Security →</Link>
        </div>
      </div>
    </div>
  );
}

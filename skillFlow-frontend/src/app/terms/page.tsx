"use client";

import Link from "next/link";
import { FileText, UserCheck, Briefcase, AlertTriangle, ArrowLeft } from "lucide-react";

export default function TermsOfServicePage() {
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
            Platform Agreement
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1F2937]">
            Terms of Service
          </h1>
          <p className="text-sm text-[#57534E] mt-2">
            Effective Date: December 2026 &bull; SkillFlow Talent Platform
          </p>
        </div>

        <div className="rounded-3xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 shadow-sm space-y-8 text-sm leading-relaxed text-[#334155]">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1F2937] flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-[#C2410C]" /> 1. Account Eligibility &amp; Conduct
            </h2>
            <p>
              By registering on SkillFlow as a Candidate or Employer, you agree to provide accurate profile and company details, maintain confidentiality of your login credentials, and refrain from unauthorized scraping, impersonation, or automated spam submissions.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1F2937] flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-[#C2410C]" /> 2. Employer Job Listings &amp; Verification
            </h2>
            <p>
              Employers must complete organization verification prior to publishing live job listings. Posted positions must represent genuine openings with transparent compensation, work type, and qualification requirements. Administrators reserve the right to close, reject, or moderate non-compliant listings.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1F2937] flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#C2410C]" /> 3. Candidate Applications &amp; Content
            </h2>
            <p>
              Candidates retain ownership of their resume documents and portfolio links. Submitting an application grants the target employer permission to review your credentials exclusively for recruiting evaluation.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1F2937] flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#C2410C]" /> 4. Service Availability &amp; Updates
            </h2>
            <p>
              SkillFlow continually improves platform workflows and may update these terms as new capabilities launch. Questions regarding enterprise agreements or moderation decisions can be submitted via{" "}
              <Link href="/contact" className="font-semibold text-[#C2410C] hover:underline">
                Contact &amp; Support
              </Link>.
            </p>
          </section>
        </div>

        <div className="flex flex-wrap gap-4 text-xs font-semibold">
          <Link href="/privacy" className="text-[#C2410C] hover:underline">Read Privacy Policy →</Link>
          <Link href="/security" className="text-[#C2410C] hover:underline">View Platform Security →</Link>
        </div>
      </div>
    </div>
  );
}

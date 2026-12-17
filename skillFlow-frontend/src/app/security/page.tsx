"use client";

import Link from "next/link";
import { ShieldCheck, KeyRound, Server, CheckCircle2, ArrowLeft } from "lucide-react";

export default function SecurityPage() {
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
            Trust &amp; Infrastructure
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1F2937]">
            Security at SkillFlow
          </h1>
          <p className="text-sm text-[#57534E] mt-2">
            Enterprise-grade authentication, strict role-based access control, and encrypted data transport.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              icon: KeyRound,
              title: "Token & Session Architecture",
              desc: "Short-lived signed JWT access tokens paired with rotating HttpOnly, Secure refresh cookies protect user sessions against XSS token theft and replay.",
            },
            {
              icon: ShieldCheck,
              title: "Role-Based & Tenant Isolation",
              desc: "Every API route enforces backend RBAC and resource ownership checks so Candidates, Employers, and Admins can only access authorized records.",
            },
            {
              icon: Server,
              title: "Transport & Storage Controls",
              desc: "All traffic is served over TLS/HTTPS with parameterized PostgreSQL queries via Prisma ORM, file-type validation on PDF uploads, and rate limiting.",
            },
            {
              icon: CheckCircle2,
              title: "Auditability & Verification",
              desc: "Every administrative moderation decision, company verification update, and status change is recorded in immutable audit logs with actor traceability.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-3xl border border-[#E7E5E4] bg-[#FFFFFF] p-6 shadow-sm space-y-2.5"
            >
              <div className="h-10 w-10 rounded-xl bg-[#FFF7ED] border border-[#FDBA74] text-[#C2410C] flex items-center justify-center">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-base font-bold text-[#1F2937]">{title}</h2>
              <p className="text-xs leading-relaxed text-[#57534E]">{desc}</p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 shadow-sm space-y-3 text-sm text-[#334155]">
          <h2 className="text-lg font-bold text-[#1F2937]">Responsible Vulnerability Disclosure</h2>
          <p>
            If you discover a potential security vulnerability or suspicious activity on SkillFlow, please report it immediately through our{" "}
            <Link href="/contact" className="font-semibold text-[#C2410C] hover:underline">
              Support &amp; Security Contact form
            </Link>{" "}
            so our engineering team can investigate promptly.
          </p>
        </div>

        <div className="flex flex-wrap gap-4 text-xs font-semibold">
          <Link href="/privacy" className="text-[#C2410C] hover:underline">Read Privacy Policy →</Link>
          <Link href="/terms" className="text-[#C2410C] hover:underline">Read Terms of Service →</Link>
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import SkillFlowLogo from "@/components/SkillFlowLogo";
import { useAuth } from "@/context/AuthContext";

export default function Footer() {
  const { isAuthenticated, user } = useAuth();
  const role = user?.role?.toUpperCase();

  return (
    <footer className="border-t border-[#E7E5E4] bg-[#FFFFFF] text-[#57534E]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <SkillFlowLogo />
            <p className="text-sm leading-relaxed text-[#57534E]">
              SkillFlow connects top candidates with leading global employers through streamlined hiring workflows, verified skill profiles, and automated pipeline intelligence.
            </p>
          </div>

          {/* Role Aware Navigation Column 1 */}
          {role === "ADMIN" ? (
            <div>
              <h4 className="font-semibold text-sm mb-3 text-[#1F2937]">Admin Console</h4>
              <ul className="space-y-2 text-sm text-[#334155]">
                <li><Link href="/admin/dashboard" className="hover:text-[#C2410C] transition">Admin Dashboard</Link></li>
                <li><Link href="/admin/users" className="hover:text-[#C2410C] transition">User Management</Link></li>
                <li><Link href="/admin/companies" className="hover:text-[#C2410C] transition">Company Verifications</Link></li>
                <li><Link href="/admin/jobs" className="hover:text-[#C2410C] transition">Job Moderation</Link></li>
              </ul>
            </div>
          ) : role === "EMPLOYER" ? (
            <div>
              <h4 className="font-semibold text-sm mb-3 text-[#1F2937]">For Employers</h4>
              <ul className="space-y-2 text-sm text-[#334155]">
                <li><Link href="/employer/dashboard" className="hover:text-[#C2410C] transition">Employer Dashboard</Link></li>
                <li><Link href="/employer/jobs/create" className="hover:text-[#C2410C] transition">Post a Job</Link></li>
                <li><Link href="/employer/jobs" className="hover:text-[#C2410C] transition">Manage Postings</Link></li>
                <li><Link href="/employer/applications" className="hover:text-[#C2410C] transition">Hiring Pipeline</Link></li>
                <li><Link href="/employer/company" className="hover:text-[#C2410C] transition">Company Profile</Link></li>
              </ul>
            </div>
          ) : (
            <div>
              <h4 className="font-semibold text-sm mb-3 text-[#1F2937]">For Candidates</h4>
              <ul className="space-y-2 text-sm text-[#334155]">
                <li><Link href="/jobs" className="hover:text-[#C2410C] transition">Browse Jobs</Link></li>
                <li><Link href="/candidate/dashboard" className="hover:text-[#C2410C] transition">Candidate Dashboard</Link></li>
                <li><Link href="/candidate/profile" className="hover:text-[#C2410C] transition">My Profile</Link></li>
                <li><Link href="/candidate/resume" className="hover:text-[#C2410C] transition">Resume Center</Link></li>
                <li><Link href="/candidate/applications" className="hover:text-[#C2410C] transition">Track Applications</Link></li>
              </ul>
            </div>
          )}

          <div>
            <h4 className="font-semibold text-sm mb-3 text-[#1F2937]">Platform Resources</h4>
            <ul className="space-y-2 text-sm text-[#334155]">
              <li><Link href="/about" className="hover:text-[#C2410C] transition">About SkillFlow</Link></li>
              <li><Link href="/contact" className="hover:text-[#C2410C] transition">Contact &amp; Support</Link></li>
              <li><Link href="/jobs" className="hover:text-[#C2410C] transition">Explore Opportunities</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-3 text-[#1F2937]">Security &amp; Account</h4>
            <ul className="space-y-2 text-sm text-[#334155]">
              {isAuthenticated ? (
                <>
                  <li><Link href="/settings" className="hover:text-[#C2410C] transition">Account Settings</Link></li>
                  <li><span className="text-xs uppercase font-bold tracking-wider text-[#C2410C]">{user?.role} ACCOUNT</span></li>
                </>
              ) : (
                <>
                  <li><Link href="/login" className="hover:text-[#C2410C] transition">Sign In</Link></li>
                  <li><Link href="/register" className="hover:text-[#C2410C] transition">Create Account</Link></li>
                  <li><Link href="/admin/login" className="hover:text-[#C2410C] transition">Admin Portal</Link></li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-[#E7E5E4] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#57534E]">
          <p>&copy; {new Date().getFullYear()} SkillFlow Technologies. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-[#1F2937] transition">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[#1F2937] transition">Terms of Service</Link>
            <Link href="/security" className="hover:text-[#1F2937] transition">Security</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

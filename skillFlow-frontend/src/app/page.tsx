"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { jobApi } from "@/services/job.api";
import { SafeAvatar } from "@/components/SafeAvatar";
import { Search, MapPin, Briefcase, Sparkles, Building2, CheckCircle2, ArrowRight, TrendingUp } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [featuredJobs, setFeaturedJobs] = useState<any[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState(false);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setLoadingJobs(true);
        setJobsError(false);
        const res = await jobApi.getJobs({ limit: 6 });
        if (res.success && res.data) {
          setFeaturedJobs(Array.isArray(res.data) ? res.data : res.data.jobs || []);
        } else {
          setJobsError(true);
        }
      } catch (e) {
        console.error(e);
        setJobsError(true);
      } finally {
        setLoadingJobs(false);
      }
    })();
  }, []);

  return (
    <div className="flex flex-col" style={{ backgroundColor: "var(--color-bg)" }}>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFF7ED] via-[#FAF9F7] to-transparent py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FDBA74] bg-[#FFF7ED] px-3.5 py-1 text-xs font-bold text-[#1F2937] shadow-sm mb-6">
              <Sparkles className="h-3.5 w-3.5 text-[#C2410C]" />
              <span>The Next-Gen Career & Hiring Ecosystem</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-tight" style={{ color: "var(--color-text)" }}>
              Where verified skills meet <span className="text-[#C2410C]">boundless opportunity.</span>
            </h1>

            <p className="mt-6 text-lg leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
              SkillFlow empowers job seekers to showcase validated competencies and helps employers hire top-tier talent with complete pipeline transparency.
            </p>

            {/* Hero Search Box */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const params = new URLSearchParams();
                if (search.trim()) params.set("search", search.trim());
                if (location.trim()) params.set("location", location.trim());
                const query = params.toString();
                router.push(`/jobs${query ? `?${query}` : ""}`);
              }}
              className="mt-8 flex flex-col sm:flex-row items-center gap-2 rounded-2xl border p-2 shadow-xl shadow-stone-900/5"
              style={{ backgroundColor: "var(--color-bg-card)", borderColor: "var(--color-border)" }}
            >
              <div className="flex flex-1 items-center gap-2 px-3 py-2 w-full">
                <Search className="h-5 w-5 text-[#57534E] shrink-0" />
                <input
                  type="text"
                  placeholder="Job title, keywords, or skills..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-transparent text-sm focus:outline-none"
                  style={{ color: "var(--color-text)" }}
                />
              </div>

              <div className="hidden sm:block h-6 w-px" style={{ backgroundColor: "var(--color-border)" }} />

              <div className="flex flex-1 items-center gap-2 px-3 py-2 w-full">
                <MapPin className="h-5 w-5 text-[#57534E] shrink-0" />
                <input
                  type="text"
                  placeholder="City, state, or Remote"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-transparent text-sm focus:outline-none"
                  style={{ color: "var(--color-text)" }}
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto rounded-xl bg-[#F97316] px-7 py-3 text-sm font-bold text-[#1F2937] shadow-md transition hover:bg-[#EA580C]"
              >
                Find Jobs
              </button>
            </form>          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="py-16" style={{ backgroundColor: "var(--color-bg)" }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl" style={{ color: "var(--color-text)" }}>Featured Opportunities</h2>
              <p className="text-sm mt-1" style={{ color: "var(--color-text-muted)" }}>Explore recently opened positions from verified organizations</p>
            </div>
            <Link href="/jobs" className="mt-4 sm:mt-0 flex items-center gap-1.5 text-sm font-semibold text-[#C2410C] hover:text-[#C2410C]">
              View all jobs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loadingJobs ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-52 animate-pulse rounded-2xl border p-6"
                  style={{ backgroundColor: "var(--color-bg-card)", borderColor: "var(--color-border)" }}
                />
              ))}
            </div>
          ) : featuredJobs.length === 0 ? (
            <div
              className="rounded-2xl border p-10 text-center"
              style={{ backgroundColor: "var(--color-bg-card)", borderColor: "var(--color-border)" }}
            >
              <Briefcase className="mx-auto h-10 w-10 text-[#C2410C] mb-3 opacity-80" />
              <h3 className="text-base font-bold" style={{ color: "var(--color-text)" }}>
                {jobsError ? "Unable to load opportunities right now" : "No featured opportunities posted yet"}
              </h3>
              <p className="mt-1 text-sm" style={{ color: "var(--color-text-muted)" }}>
                {jobsError
                  ? "Please try refreshing the page or browse all jobs in a moment."
                  : "Verified employers are actively onboarding. Check back soon or explore open roles."}
              </p>
              <Link
                href="/jobs"
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#F97316] px-5 py-2.5 text-xs font-bold text-[#1F2937] hover:bg-[#EA580C] transition"
              >
                Explore All Jobs <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredJobs.map((job) => (
                <div
                  key={job.id}
                  className="group relative flex flex-col justify-between rounded-2xl border p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#FDBA74] hover:shadow-md"
                  style={{ backgroundColor: "var(--color-bg-card)", borderColor: "var(--color-border)" }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="rounded-full bg-[#FFF7ED] px-3 py-1 text-xs font-semibold text-[#C2410C]">
                        {job.workType || "Full-time"}
                      </span>
                      {job.salaryMin && (
                        <span className="text-xs font-bold text-[#047857]">
                          ₹{(job.salaryMin / 100000).toFixed(1)}L - ₹{(job.salaryMax / 100000).toFixed(1)}L
                        </span>
                      )}
                    </div>

                    <div className="flex items-start gap-3">
                      <SafeAvatar
                        src={job.company?.logoUrl || job.companyLogo}
                        alt={job.company?.name || "Verified Partner"}
                        sizeClass="h-10 w-10"
                        kind="company"
                        roundedClass="rounded-xl"
                      />
                      <div className="min-w-0">
                        <h3 className="font-bold text-lg group-hover:text-[#C2410C] transition truncate" style={{ color: "var(--color-text)" }}>
                          {job.title}
                        </h3>
                        <p className="text-sm mt-0.5 font-medium truncate" style={{ color: "var(--color-text-muted)" }}>
                          {job.company?.name || "Verified Partner"}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs line-clamp-2 mt-3 leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
                      {job.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t pt-4 flex items-center justify-between" style={{ borderColor: "var(--color-border)" }}>
                    <span className="flex items-center gap-1 text-xs" style={{ color: "var(--color-text-subtle)" }}>
                      <MapPin className="h-3.5 w-3.5" />
                      {job.location || "Remote"}
                    </span>
                    <Link
                      href={`/jobs/${job.id}`}
                      className="rounded-lg px-3.5 py-1.5 text-xs font-bold text-[#1F2937] transition bg-[#F97316] hover:bg-[#EA580C]"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Role Benefits Grid */}
      <section className="py-16 border-t border-b" style={{ backgroundColor: "var(--color-bg-muted)", borderColor: "var(--color-border)" }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: "var(--color-text)" }}>Designed for modern hiring</h2>
            <p className="text-sm mt-2" style={{ color: "var(--color-text-muted)" }}>Whether you&apos;re taking your next career leap or building a world-class team</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Candidate Card */}
            <div className="rounded-3xl border p-8 sm:p-10 shadow-sm relative overflow-hidden" style={{ backgroundColor: "var(--color-bg-card)", borderColor: "var(--color-border)" }}>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#C2410C] mb-6">
                <Briefcase className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold" style={{ color: "var(--color-text)" }}>For Candidates</h3>
              <p className="text-sm mt-2" style={{ color: "var(--color-text-muted)" }}>Create an authenticated skill profile, apply seamlessly, and track pipeline progress in real-time.</p>
              <ul className="mt-6 space-y-3 text-sm" style={{ color: "var(--color-text-muted)" }}>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#047857] shrink-0" /> Verified skills & portfolio highlights</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#047857] shrink-0" /> Live status updates from employers</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#047857] shrink-0" /> One-click tailored job applications</li>
              </ul>
              <div className="mt-8">
                <Link href="/register" className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-bold text-[#1F2937] shadow-sm hover:bg-[#EA580C]">
                  Join as Candidate <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Employer Card */}
            <div className="rounded-3xl border p-8 sm:p-10 shadow-sm relative overflow-hidden" style={{ backgroundColor: "var(--color-bg-card)", borderColor: "var(--color-border)" }}>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#C2410C] mb-6">
                <Building2 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold" style={{ color: "var(--color-text)" }}>For Employers</h3>
              <p className="text-sm mt-2" style={{ color: "var(--color-text-muted)" }}>Publish roles, review candidate dossiers, and collaborate with structured status pipelines.</p>
              <ul className="mt-6 space-y-3 text-sm" style={{ color: "var(--color-text-muted)" }}>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#C2410C] shrink-0" /> Post and manage job requirements</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#C2410C] shrink-0" /> Integrated candidate review pipeline</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#C2410C] shrink-0" /> Verified company badge & trust rating</li>
              </ul>
              <div className="mt-8">
                <Link href="/register" className="inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold hover:opacity-80" style={{ backgroundColor: "var(--color-text)", color: "var(--color-bg)" }}>
                  Hire on SkillFlow <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

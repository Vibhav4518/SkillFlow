"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useEmployerVerification } from "@/hooks/useEmployerVerification";
import SkillFlowLogo from "@/components/SkillFlowLogo";
import NotificationDropdown from "@/components/NotificationDropdown";
import {
  Menu, X, User, LogOut, LayoutDashboard,
  PlusCircle, ShieldCheck, Settings, Bell, Bookmark, FileText
} from "lucide-react";

function Avatar({ name, photoUrl, size = "sm" }: { name?: string; photoUrl?: string; size?: "sm" | "md" }) {
  const sz = size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";
  if (photoUrl) {
    return (
      <div className={`${sz} relative overflow-hidden rounded-full border border-[#E7E5E4] shrink-0 bg-[#F3F0EB]`}>
        <Image src={photoUrl} alt={name || "User avatar"} width={40} height={40} className="h-full w-full object-cover rounded-full" unoptimized />
      </div>
    );
  }
  return (
    <div className={`${sz} flex items-center justify-center rounded-full bg-[#F3F0EB] border border-[#E7E5E4] text-[#334155] shrink-0`}>
      <User className="h-4 w-4" />
    </div>
  );
}

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { success } = useToast();
  const { verifyOrWarn } = useEmployerVerification();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = async () => {
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    await logout();
    success("Logged out successfully");
    router.replace("/");
  };

  const getProfileUrl = () => {
    if (!user?.role) return "/candidate/dashboard";
    const role = user.role.toUpperCase();
    if (role === "ADMIN") return "/admin/profile";
    if (role === "EMPLOYER") return "/employer/company";
    return "/candidate/dashboard";
  };

  const getDashboardUrl = () => {
    if (!user?.role) return "/candidate/dashboard";
    const role = user.role.toUpperCase();
    if (role === "ADMIN") return "/admin/dashboard";
    if (role === "EMPLOYER") return "/employer/dashboard";
    return "/candidate/dashboard";
  };

  const getBookmarksUrl = () => {
    if (!user?.role) return "/candidate/bookmarks";
    const role = user.role.toUpperCase();
    if (role === "EMPLOYER") return "/employer/bookmarks";
    return "/candidate/bookmarks";
  };

  const displayName = user?.fullName || "My Account";
  const firstName = displayName.split(" ")[0];
  const avatarPhoto = user?.profilePhotoUrl || user?.avatarUrl || (user as any)?.photoUrl || (user as any)?.avatar || (user as any)?.candidateProfile?.profilePhotoUrl || (user as any)?.candidateProfile?.photoUrl || (user as any)?.employerProfile?.profilePhotoUrl || (user as any)?.employerProfile?.logoUrl;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E7E5E4] bg-[#FFFFFF]/95 backdrop-blur-md text-[#1F2937] shadow-xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <SkillFlowLogo />

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#334155]">
          {isAuthenticated && user?.role === "EMPLOYER" ? (
            <>
              <Link href="/employer/jobs" className="transition hover:text-[#C2410C]">
                My Jobs
              </Link>
              <Link href="/employer/applications" className="transition hover:text-[#C2410C]">
                Applications
              </Link>
            </>
          ) : isAuthenticated && user?.role === "CANDIDATE" ? (
            <>
              <Link href="/jobs" className="transition hover:text-[#C2410C]">
                Browse Jobs
              </Link>
              <Link href="/about" className="transition hover:text-[#C2410C]">
                About
              </Link>
              <Link href="/contact" className="transition hover:text-[#C2410C]">
                Contact
              </Link>
            </>
          ) : isAuthenticated && user?.role === "ADMIN" ? (
            <Link
              href="/admin/dashboard"
              className="flex items-center gap-1 font-semibold text-[#C2410C] transition hover:text-[#9A3412]"
            >
              <ShieldCheck className="h-4 w-4" /> Admin Console
            </Link>
          ) : (
            <>
              <Link href="/jobs" className="transition hover:text-[#C2410C]">
                Browse Jobs
              </Link>
              <Link href="/about" className="transition hover:text-[#C2410C]">
                About
              </Link>
              <Link href="/contact" className="transition hover:text-[#C2410C]">
                Contact
              </Link>
            </>
          )}
        </nav>

        {/* Right Side */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <NotificationDropdown />

              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2.5 rounded-full border border-[#E7E5E4] bg-[#FAF9F7] px-2.5 py-1 text-sm font-medium text-[#1F2937] hover:bg-[#F3F0EB] transition shadow-xs"
                  aria-label="Open user menu"
                  aria-expanded={userDropdownOpen}
                >
                  <Avatar name={displayName} photoUrl={avatarPhoto} />
                  <span className="max-w-[120px] truncate text-xs font-semibold pr-1">{firstName}</span>
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#E7E5E4] bg-[#FFFFFF] p-2 shadow-xl z-50 text-[#1F2937]">
                    <div className="px-3 py-2.5 border-b border-[#E7E5E4] mb-1">
                      <p className="font-semibold text-sm truncate text-[#1F2937]">
                        {displayName}
                      </p>
                      <p className="text-xs truncate text-[#57534E]">
                        {user?.email}
                      </p>
                      <span className="mt-1 inline-block rounded bg-[#FFF7ED] text-[#C2410C] border border-[#FDBA74] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                        {user?.role}
                      </span>
                    </div>

                    <div className="py-1 space-y-0.5">
                      <Link
                        href={getDashboardUrl()}
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition hover:bg-[#FAF9F7] text-[#334155] hover:text-[#1F2937]"
                      >
                        <LayoutDashboard className="h-4 w-4 text-[#57534E]" />
                        Dashboard
                      </Link>

                      {user?.role === "EMPLOYER" && (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            setUserDropdownOpen(false);
                            verifyOrWarn(() => router.push("/employer/jobs/create"));
                          }}
                          className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition hover:bg-[#FFF7ED] text-[#C2410C] text-left"
                        >
                          <PlusCircle className="h-4 w-4 text-[#C2410C]" />
                          Post a Job
                        </button>
                      )}

                      {user?.role !== "ADMIN" && (
                        <Link
                          href={getBookmarksUrl()}
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition hover:bg-[#FAF9F7] text-[#334155] hover:text-[#1F2937]"
                        >
                          <Bookmark className="h-4 w-4 text-[#57534E]" />
                          {user?.role === "EMPLOYER" ? "Bookmarked Candidates" : "Bookmarks"}
                        </Link>
                      )}

                      {user?.role === "CANDIDATE" && (
                        <Link
                          href="/candidate/applications"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition hover:bg-[#FAF9F7] text-[#334155] hover:text-[#1F2937]"
                        >
                          <FileText className="h-4 w-4 text-[#57534E]" />
                          My Applications
                        </Link>
                      )}

                      <Link
                        href="/notifications"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition hover:bg-[#FAF9F7] text-[#334155] hover:text-[#1F2937]"
                      >
                        <Bell className="h-4 w-4 text-[#57534E]" />
                        Notification
                      </Link>

                      <Link
                        href="/settings"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition hover:bg-[#FAF9F7] text-[#334155] hover:text-[#1F2937]"
                      >
                        <Settings className="h-4 w-4 text-[#57534E]" />
                        Settings
                      </Link>

                      <div className="my-1 border-t border-[#E7E5E4]" />

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-red-50 transition"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-xs font-semibold text-[#334155] hover:text-[#1F2937] transition"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-[#F97316] px-4 py-2 text-xs font-bold text-[#1F2937] hover:bg-[#EA580C] transition shadow-xs"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <div className="flex md:hidden items-center gap-2">
          {isAuthenticated && <NotificationDropdown />}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-[#334155] hover:text-[#1F2937] hover:bg-[#F3F0EB] transition"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E7E5E4] bg-[#FFFFFF] px-4 py-5 space-y-4 text-[#334155]">
          {isAuthenticated && user?.role === "EMPLOYER" ? (
            <>
              <Link href="/employer/jobs" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold hover:text-[#C2410C]">My Jobs</Link>
              <Link href="/employer/applications" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold hover:text-[#C2410C]">Applications</Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  verifyOrWarn(() => router.push("/employer/jobs/create"));
                }}
                className="block w-full text-left py-2 text-sm font-semibold text-[#C2410C] hover:text-[#9A3412]"
              >
                Post a Job
              </button>
              <Link href="/employer/bookmarks" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold hover:text-[#C2410C]">Bookmarked Candidates</Link>
            </>
          ) : isAuthenticated && user?.role === "ADMIN" ? (
            <>
              <Link href="/admin/dashboard" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-1.5 py-2 text-sm font-semibold text-[#C2410C] hover:text-[#9A3412]">
                <ShieldCheck className="h-4 w-4" /> Admin Console
              </Link>
            </>
          ) : (
            <>
              <Link href="/jobs" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold hover:text-[#C2410C]">Browse Jobs</Link>
              <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold hover:text-[#C2410C]">About</Link>
              <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold hover:text-[#C2410C]">Contact</Link>
              {isAuthenticated && user?.role === "CANDIDATE" && (
                <>
                  <Link href="/candidate/applications" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold hover:text-[#C2410C]">My Applications</Link>
                  <Link href="/candidate/bookmarks" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold hover:text-[#C2410C]">Bookmarks</Link>
                </>
              )}
            </>
          )}

          {isAuthenticated ? (
            <div className="border-t border-[#E7E5E4] pt-4 space-y-2">
              <div className="flex items-center gap-3 px-1 pb-3">
                <Avatar name={displayName} photoUrl={avatarPhoto} size="md" />
                <div>
                  <p className="font-bold text-sm text-[#1F2937]">{displayName}</p>
                  <p className="text-xs text-[#57534E]">{user?.email}</p>
                </div>
              </div>
              <Link href={getProfileUrl()} onClick={() => setMobileMenuOpen(false)} className="block py-2 font-semibold text-[#334155] hover:text-[#1F2937]">My Profile</Link>
              <Link href={getDashboardUrl()} onClick={() => setMobileMenuOpen(false)} className="block py-2 font-semibold text-[#C2410C] hover:text-[#9A3412]">Go to Dashboard</Link>
              <Link href="/notifications" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-semibold text-[#334155] hover:text-[#1F2937]">Notifications</Link>
              <Link href="/settings" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-semibold text-[#334155] hover:text-[#1F2937]">Settings</Link>
              <button onClick={handleLogout} className="block w-full text-left py-2 font-semibold text-[#B91C1C] hover:text-red-800">Sign Out</button>
            </div>
          ) : (
            <div className="border-t border-[#E7E5E4] pt-4 flex flex-col gap-2">
              <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="w-full text-center rounded-xl border border-[#D6D3D1] py-2.5 font-semibold text-[#1F2937] bg-[#FFFFFF]">Sign In</Link>
              <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="w-full text-center rounded-xl bg-[#F97316] py-2.5 font-bold text-[#1F2937] hover:bg-[#EA580C]">Create Free Account</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

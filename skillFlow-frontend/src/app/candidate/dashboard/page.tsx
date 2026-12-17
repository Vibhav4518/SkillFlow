"use client";

import dynamic from "next/dynamic";
import ProtectedRoute from "@/components/ProtectedRoute";

const CandidateProfileContent = dynamic(
  () => import("@/components/CandidateProfileContent"),
  {
    loading: () => (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#F97316] border-t-transparent" />
      </div>
    ),
  }
);

export default function CandidateDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["CANDIDATE"]}>
      <CandidateProfileContent />
    </ProtectedRoute>
  );
}

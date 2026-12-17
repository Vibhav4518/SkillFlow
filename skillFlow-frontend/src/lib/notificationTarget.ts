export function getNotificationHref(notif: any, userRole?: string | null): string {
  const type = String(notif?.type || "").toUpperCase();
  const meta = notif?.metadata && typeof notif.metadata === "object" ? notif.metadata : {};
  const role = String(userRole || "").toUpperCase();

  switch (type) {
    case "NEW_JOB_APPLICATION":
    case "APPLICATION_WITHDRAWN":
      return "/employer/applications";
    case "APPLICATION_STATUS":
    case "APPLICATION_STATUS_UPDATE":
      return "/candidate/applications";
    case "COMPANY_VERIFICATION_UPDATED":
      return "/employer/company";
    case "COMPANY_VERIFICATION_SUBMITTED":
    case "COMPANY_CREATED":
      return "/admin/companies";
    case "JOB_STATUS_UPDATED":
      return role === "EMPLOYER" ? "/employer/jobs" : "/admin/jobs";
    case "JOB_POSTED":
    case "JOB_CREATED":
      return role === "ADMIN" ? "/admin/jobs" : meta.jobId ? `/jobs/${meta.jobId}` : "/employer/jobs";
    case "USER_REGISTERED":
      return "/admin/users";
    case "CONTACT_MESSAGE":
      return "/admin/contact-messages";
    case "JOB_REVIEW":
      return meta.jobId ? `/jobs/${meta.jobId}` : "/jobs";
    case "COMPANY_REVIEW":
      return meta.companyId ? `/companies/${meta.companyId}` : "/employer/dashboard";
    default:
      if (meta.jobId) return `/jobs/${meta.jobId}`;
      if (role === "ADMIN") return "/admin/dashboard";
      if (role === "EMPLOYER") return "/employer/dashboard";
      return "/candidate/dashboard";
  }
}

export function emitNotificationsSync() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("notifications:sync"));
  }
}

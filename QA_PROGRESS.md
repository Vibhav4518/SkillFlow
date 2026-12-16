# SkillFlow QA Progress & Audit Tracker

**Live Frontend:** https://skillflow-frontend-blush.vercel.app/  
**Live Backend:** https://skillflow-5ses.onrender.com  
**Database (configured in `.env`):** `dpg-daaksqdg1s2s73dg3vk0-a.ohio-postgres.render.com/hiring_platform_z6kd`

---

## PART 1: AUDIT AND FIX THE FOUNDATION

### Checklist
- [x] Read frontend, backend, and DB schema (`prisma/schema.prisma`); list all pages, routes, API endpoints, tables, and roles.
- [~] Open every page on the live site (public + auth + unauthenticated redirect routes audited; authenticated Candidate/Employer/Admin pages and `/jobs/[id]`, `/companies/[id]` blocked by live DB outage).
- [~] Test every API for success, validation errors, 401, 403, and 404 (unauthenticated & login checks run against live backend; DB-backed 200/403/404/validation live checks blocked by live DB outage).
- [~] Verify frontend, backend, and database connectivity (Vercel -> Render connected and CORS working; Render/local -> Render PostgreSQL failing with `Connection terminated unexpectedly`).
- [ ] Fix every bug, redeploy, and retest all pages & APIs on live URL until all are `PASS`.

---

## System Inventory

### Roles (`enum Role` in `prisma/schema.prisma`)
- `CANDIDATE`
- `EMPLOYER`
- `ADMIN`
- `COMPANY_ADMIN`

### Database Tables (`prisma/schema.prisma` — 16 tables)
1. `users` (`User`)
2. `refresh_tokens` (`RefreshToken`)
3. `candidate_profiles` (`CandidateProfile`)
4. `candidate_education` (`Education`)
5. `skills` (`Skill`)
6. `candidate_skills` (`CandidateSkill`)
7. `candidate_languages` (`CandidateLanguage`)
8. `candidate_experiences` (`CandidateExperience`)
9. `candidate_projects` (`CandidateProject`)
10. `candidate_certifications` (`CandidateCertification`)
11. `companies` (`Company`)
12. `employer_profiles` (`EmployerProfile`)
13. `job_categories` (`JobCategory`)
14. `jobs` (`Job`)
15. `job_skills` (`JobSkill`)
16. `job_applications` (`JobApplication`)
17. `application_status_history` (`ApplicationStatusHistory`)
18. `notifications` (`Notification`)
19. `contact_messages` (`ContactMessage`)
20. `audit_logs` (`AuditLog`)
21. `company_reviews` (`CompanyReview`)
22. `bookmarks` (`Bookmark`)

*(Note: 22 Prisma models / PostgreSQL tables total.)*

---

## Bugs Found & Fixes Applied (Local Code — Pending Redeploy & Live Retest)

1. **CRITICAL BLOCKER — PostgreSQL Database Unreachable (`Connection terminated unexpectedly`)**
   - **Evidence:** Direct connection test to `DATABASE_URL` (`dpg-daaksqdg1s2s73dg3vk0-a.ohio-postgres.render.com/hiring_platform_z6kd`) resolved DNS and TCP (`3.129.155.172:5432`) and failed with `Error: Connection terminated unexpectedly`. Live Render backend returns HTTP `500 INTERNAL_SERVER_ERROR` on `/api/v1/jobs`, `/api/v1/companies`, `/api/v1/skills`, `/api/v1/users`.
   - **Action Needed:** Restore/provision a live PostgreSQL `DATABASE_URL` on Render (and update `skillFlow-backend/.env` if needed).

2. **Missing Auth & RBAC on `/api/v1/users`, `/api/v1/skills`, `/api/v1/job-applications`, `/api/v1/companies`**
   - **Evidence:** `user.routes.ts` had no `authGuard`/`requireRole`; `skill.routes.ts` write routes had no `authGuard`/`requireRole`/`validate`; `job-application.routes.ts` skipped `authGuard` when `Authorization` header was omitted; `company.routes.ts` allowed any authenticated user to call `PATCH /:companyId/verification` and lacked company ownership checks on `PATCH`/`DELETE /:companyId`.
   - **Fix Applied:** Added `authGuard` and `requireRole(...)` across `user.routes.ts`, `skill.routes.ts`, `job-application.routes.ts`, and `company.routes.ts`, plus `assertCompanyOwnership` in `company.controller.ts`.

3. **Hardcoded Mock / Fallback Data in Production Repositories**
   - **Evidence:** `GET https://skillflow-5ses.onrender.com/api/v1/job-applications` returned hardcoded `app_9001` (`job_demo`, `cand_demo`, `https://cdn.example.com/resumes/js_101.pdf`); `auth.repository.ts` fell back to hardcoded `memoryUsers` (`sneha@gmail.com`, `jordan.lee@example.com`, `avery.patel@company.com`) on DB errors.
   - **Fix Applied:** Gated in-memory fallback strictly behind `NODE_ENV === "test"` in `auth.repository.ts` and `job-application.repository.ts` so `development`/`production` never serve mock data or swallow DB failures.

4. **Plain `Error` Thrown Instead of HTTP 404/409/400 Errors**
   - **Evidence:** `UserService`, `SkillService`, `CompanyService`, `AdminService`, `bookmarksService`, and Prisma `P2025`/`P2002`/`P2003` errors returned HTTP 500 instead of 404/409/400.
   - **Fix Applied:** Updated `error.middleware.ts` to map Prisma `P2025`->404, `P2002`->409, `P2003`/`P2023`->400, and malformed JSON `SyntaxError`->400; updated services to throw `NotFoundError`, `ConflictError`, `ForbiddenError`, and `BadRequestError`.

5. **Endpoint & Status Mismatches**
   - **Evidence & Fixes:**
     - `employer.api.ts` sent `PUT /employer-profile/me` while backend only had `PATCH /me` -> updated `employer.api.ts` to `PATCH` and added `PUT /me` alias in `employer-profile.routes.ts`.
     - `job.service.ts` dropped `companyId` query filter when calling `findAllWithFilters` -> forwarded `companyId`.
     - `job-application.service.ts`, `job-application.schema.ts`, and `job-application.repository.ts` rejected `SHORTLISTED`/`INTERVIEW`/`IN_PROGRESS` and blocked `CANDIDATE` from `PATCH /:id/withdraw` -> aligned all 7 `ApplicationStatus` values and fixed candidate self-withdraw check.
     - `auth.routes.ts` lacked Zod validation on `/google`, `/forgot-password`, `/reset-password` -> added `googleLoginSchema`, `forgotPasswordSchema`, `resetPasswordSchema`.
     - `auth.repository.ts` & `auth.mapper.ts` omitted `profilePhotoUrl` from `/auth/me` & login user payload -> added `profilePhotoUrl` mapping.
     - `app.ts` CORS callback blindly returned `true` for all origins even in production -> restricted production fallback while allowing `https://skillflow-frontend-blush.vercel.app`, `env.CORS_ORIGIN`, and `localhost`.

6. **Frontend UI / Error-State Bugs**
   - **Evidence & Fixes:**
     - `/` (`src/app/page.tsx`): Blank gap under "Featured Opportunities" when 0 jobs returned -> added loading skeleton and clean empty/error state card.
     - `/jobs` (`src/app/jobs/page.tsx`): Displayed "No jobs match your criteria" on server 500 -> added explicit `fetchError` state with retry button.
     - `/admin/login` (`src/app/admin/login/page.tsx`): Duplicate `<SkillFlowLogo />` below main navbar -> removed duplicate logo.
     - `Navbar.tsx`: Mobile drawer showed generic public links to Employers/Admins and checked missing avatar fields -> updated role-aware mobile links and `profilePhotoUrl`/`avatarUrl` lookup.

---

## Pages Audit Table (Live Site: `https://skillflow-frontend-blush.vercel.app/`)

| # | Route | Auth / Role | Status | Evidence & Notes |
|---|---|---|---|---|
| 1 | `/` | Public | FAIL | Live: blank "Featured Opportunities" gap due to backend 500 + missing empty/error state. Fixed locally; pending redeploy & live DB. |
| 2 | `/jobs` | Public | FAIL | Live: backend `/api/v1/jobs` returned 500, UI showed "No jobs match your criteria". Fixed error state locally; pending redeploy & live DB. |
| 3 | `/jobs/[id]` | Public | FAIL | Not reachable from `/jobs` while DB is down (0 jobs). Pending live DB. |
| 4 | `/companies/[id]` | Public | FAIL | Not reachable while DB is down. Pending live DB. |
| 5 | `/about` | Public | PASS | HTTP 200, 0 console/network errors, 0 overflow on 1280x800 & 375x812. |
| 6 | `/contact` | Public | PASS | HTTP 200, 0 console/network errors, 0 overflow on 1280x800 & 375x812. |
| 7 | `/login` | Public | PASS | HTTP 200, 0 console/network errors, 0 overflow on 1280x800 & 375x812. |
| 8 | `/register` | Public | PASS | HTTP 200, 0 console/network errors, 0 overflow on 1280x800 & 375x812. |
| 9 | `/forgot-password` | Public | PASS | HTTP 200, 0 console/network errors, 0 overflow on 1280x800 & 375x812. |
| 10 | `/reset-password` | Public | PASS | HTTP 200, 0 console/network errors, 0 overflow on 1280x800 & 375x812. |
| 11 | `/admin/login` | Public | PASS | HTTP 200, 0 console/network errors, 0 overflow (removed duplicate logo locally). |
| 12 | `/dashboard` | Auth (All) | FAIL | Unauthenticated redirect to `/login` PASS; authenticated test blocked by live DB outage. |
| 13 | `/notifications` | Auth (All) | FAIL | Not yet tested authenticated (blocked by live DB outage). |
| 14 | `/settings` | Auth (All) | FAIL | Not yet tested authenticated (blocked by live DB outage). |
| 15 | `/candidate/dashboard` | CANDIDATE | FAIL | Unauthenticated redirect PASS; authenticated test blocked by live DB outage. |
| 16 | `/candidate/profile` | CANDIDATE | FAIL | Blocked by live DB outage. |
| 17 | `/candidate/applications` | CANDIDATE | FAIL | Blocked by live DB outage. |
| 18 | `/candidate/bookmarks` | CANDIDATE | FAIL | Blocked by live DB outage. |
| 19 | `/candidate/resume` | CANDIDATE | FAIL | Blocked by live DB outage. |
| 20 | `/employer/dashboard` | EMPLOYER | FAIL | Unauthenticated redirect PASS; authenticated test blocked by live DB outage. |
| 21 | `/employer/jobs` | EMPLOYER | FAIL | Blocked by live DB outage. |
| 22 | `/employer/jobs/create` | EMPLOYER | FAIL | Blocked by live DB outage. |
| 23 | `/employer/applications` | EMPLOYER | FAIL | Blocked by live DB outage. |
| 24 | `/employer/bookmarks` | EMPLOYER | FAIL | Blocked by live DB outage. |
| 25 | `/employer/company` | EMPLOYER | FAIL | Blocked by live DB outage. |
| 26 | `/employer/profile` | EMPLOYER | FAIL | Blocked by live DB outage. |
| 27 | `/admin/dashboard` | ADMIN | FAIL | Unauthenticated redirect PASS; authenticated test blocked by live DB outage. |
| 28 | `/admin/users` | ADMIN | FAIL | Blocked by live DB outage. |
| 29 | `/admin/companies` | ADMIN | FAIL | Blocked by live DB outage. |
| 30 | `/admin/employers` | ADMIN | FAIL | Blocked by live DB outage. |
| 31 | `/admin/jobs` | ADMIN | FAIL | Blocked by live DB outage. |
| 32 | `/admin/applications` | ADMIN | FAIL | Blocked by live DB outage. |
| 33 | `/admin/skills` | ADMIN | FAIL | Blocked by live DB outage. |
| 34 | `/admin/contact-messages` | ADMIN | FAIL | Blocked by live DB outage. |
| 35 | `/admin/audit-logs` | ADMIN | FAIL | Blocked by live DB outage. |
| 36 | `/admin/profile` | ADMIN | FAIL | Blocked by live DB outage. |

---

## Backend APIs Audit Table (Live Backend: `https://skillflow-5ses.onrender.com`)

| # | Endpoint Group | Live Status | Evidence & Notes |
|---|---|---|---|
| 1 | `GET /health` | PASS | Returns `200 OK` (`{"status":"healthy"}`) with CORS header for Vercel origin. |
| 2 | `/api/v1/auth/*` (`/auth/*`) | FAIL | `POST /login` returns `401` for DB accounts because DB connection fails and repo falls back to in-memory test users. Fixed repo fallback locally; blocked on live DB. |
| 3 | `/api/v1/users/*` | FAIL | Live `GET /api/v1/users` returned `500` without `401` auth check. Added `authGuard` + `ADMIN` role + `NotFoundError` locally; pending deploy & DB. |
| 4 | `/api/v1/candidate/*` | FAIL | Unauthenticated `/candidate/me` returns `401` PASS; authenticated checks blocked by live DB outage. |
| 5 | `/api/v1/companies/*` | FAIL | Live `GET /api/v1/companies` returned `500`. Fixed RBAC/ownership/404s locally; pending deploy & DB. |
| 6 | `/api/v1/employer-profile/*` | FAIL | Unauthenticated `/employer-profile/me` returns `401` PASS; `PUT /me` 404 mismatch fixed locally; pending deploy & DB. |
| 7 | `/api/v1/employer/*` | FAIL | Unauthenticated `/employer/dashboard` returns `401` PASS; authenticated checks blocked by live DB outage. |
| 8 | `/api/v1/skills/*` | FAIL | Live `GET`/`POST /api/v1/skills` returned `500` without auth on POST. Added `authGuard` + `ADMIN` role + validation + 404/409 locally; pending deploy & DB. |
| 9 | `/api/v1/jobs/*` | FAIL | Live `GET /api/v1/jobs` returned `500`. Fixed `companyId` filter locally; pending deploy & DB. |
| 10 | `/api/v1/job-applications/*` | FAIL | Live `GET /api/v1/job-applications` returned `200` with hardcoded `app_9001` mock data without auth! Fixed auth/RBAC, removed mock fallback, aligned all 7 statuses & candidate withdraw locally; pending deploy & DB. |
| 11 | `/api/v1/admin/*` | FAIL | Unauthenticated `/admin/dashboard` returns `401` PASS; authenticated checks blocked by live DB outage. |
| 12 | `/api/v1/notifications/*` | FAIL | Unauthenticated `/notifications` returns `401` PASS; authenticated checks blocked by live DB outage. |
| 13 | `/api/v1/contact/*` | FAIL | Unauthenticated `/contact/messages` returns `401` PASS; `POST /contact` & admin checks blocked by live DB outage. |
| 14 | `/api/v1/bookmarks/*` | FAIL | Unauthenticated `/bookmarks` returns `401` PASS; authenticated checks blocked by live DB outage. |

---

## PART 2: AUTH AND RBAC

### Checklist
- [ ] Test register, login, logout, session expiry, and password reset for Candidate, Employer, and Admin (`/admin/login`) on live site (blocked by live DB outage).
- [ ] Create Employer (`employer1@example.com`) and Candidate (`candidate1@example.com`) through the website UI (blocked by live DB outage).
- [~] Bootstrap Admin (`admin@example.com`): Public `/register` blocks `ADMIN` with `403 Forbidden`; `/admin/users` allows an existing `ADMIN` to create admins. Need user approval for safest one-time CLI bootstrap once DB is live.
- [x] Verify email/OTP handling: Checked `auth.schema.ts`, `auth.service.ts`, and `register/page.tsx` — no OTP or domain block against `@example.com`.
- [~] Cross-role & cross-tenant isolation audit & fixes applied in code; live browser/API verification pending DB & deploy.

### Part 2 Bugs Found & Fixed Locally
1. **Candidate routes lacked `requireRole("CANDIDATE")`**: `candidate.routes.ts` allowed `EMPLOYER` or `ADMIN` users to call `/api/v1/candidate/me` and auto-create/edit candidate profiles, and `GET /api/v1/candidate/:candidateId/profile` leaked any candidate's full profile to other candidates or unrelated employers. Fixed with `requireRole("CANDIDATE")` on self-routes and caller ownership/applicant checks in `candidate.controller.ts`.
2. **Application ownership bypass when profile missing & status tampering**: `job-application.service.ts` skipped ownership checks when `candidateProfile`/`employerProfile` was null and allowed `PUT/PATCH /:id` without employer ownership checks. Fixed strict ownership checks and prevented candidates from modifying `status` via `PATCH /:id`.
3. **Bookmark role/ownership gaps**: `bookmarks.service.ts` did not verify role or company ownership when bookmarking `JOB` or `APPLICATION`. Fixed role & company-ownership validation.
4. **Password reset DB error swallowing & stale client user state**: `auth.repository.ts` `updateUserPassword` swallowed DB errors in non-test environments, and `AuthContext.tsx` did not clear `user` state when `accessToken` became `null` on failed refresh. Fixed both.

### Role x Action Matrix (Code-Verified — Live Retest Pending DB & Deploy)

| Action / Resource | Unauthenticated | CANDIDATE | EMPLOYER (Owner) | EMPLOYER (Other Co.) | ADMIN | Live Verified |
|---|---|---|---|---|---|---|
| Register Candidate / Employer (`POST /auth/register`) | 201 | 201 (new) | 201 (new) | 201 (new) | 403 if `role=ADMIN` | Pending DB |
| Login / Logout / Refresh / Reset Password | 200 / 401 | 200 | 200 | 200 | 200 (`/admin/login`) | Pending DB |
| View/Edit Own Candidate Profile (`/api/v1/candidate/*`) | 401 | 200 | 403 | 403 | 403 | Pending DB |
| View Another Candidate's Profile (`/api/v1/candidate/:id/profile`) | 401 | 403 | 200 if applied, else 403 | 403 | 200 | Pending DB |
| Manage Employer Profile (`/api/v1/employer-profile/me`) | 401 | 403 | 200 | 200 (own) | 403 | Pending DB |
| Employer Dashboard / Jobs / Applicants (`/api/v1/employer/*`) | 401 | 403 | 200 (own co.) | 403/scoped | 403 | Pending DB |
| Create / Edit / Delete / Promote Job (`/api/v1/jobs/*`) | 401 | 403 | 201/200 | 403 | 200 (edit/del) | Pending DB |
| Apply to Job (`POST /api/v1/job-applications`) | 401 | 201 | 403 | 403 | 403 | Pending DB |
| View / Update / Withdraw Application | 401 | Own only (withdraw only) | Own co. apps | 403 | All | Pending DB |
| Admin Dashboard / Users / Companies / Skills / Logs (`/api/v1/admin/*`, `/api/v1/users/*`, `POST/PATCH/DELETE /api/v1/skills/*`) | 401 | 403 | 403 | 403 | 200 | Pending DB |


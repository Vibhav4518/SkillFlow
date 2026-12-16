import { Router } from "express";
import { JobApplicationController } from "../controllers/job-application.controller.js";
import { authGuard } from "../../../middlewares/auth.middleware.js";
import { requireRole } from "../../../middlewares/role.middleware.js";
import { validate } from "../../../middlewares/validation.middleware.js";
import {
  createJobApplicationSchema,
  updateJobApplicationSchema,
  updateApplicationStatusSchema,
} from "../schemas/job-application.schema.js";

const router = Router();
const jobApplicationController = new JobApplicationController();

// All job application routes require authentication
router.use(authGuard);

// Create application (Candidate only)
router.post(
  "/",
  requireRole("CANDIDATE"),
  validate(createJobApplicationSchema),
  (req, res, next) => jobApplicationController.create(req, res, next)
);

// Get applications list (scoped by authenticated user's role)
router.get(
  "/",
  requireRole("CANDIDATE", "EMPLOYER", "ADMIN"),
  (req, res, next) => jobApplicationController.findAll(req, res, next)
);

// Update application status (dedicated recruitment pipeline endpoint)
router.patch(
  "/:id/status",
  requireRole("EMPLOYER", "ADMIN"),
  validate(updateApplicationStatusSchema),
  (req, res, next) => jobApplicationController.updateStatus(req, res, next)
);

// Withdraw application (candidate)
router.patch(
  "/:id/withdraw",
  requireRole("CANDIDATE"),
  (req, res, next) => {
    req.body = { ...req.body, status: "WITHDRAWN" };
    return jobApplicationController.updateStatus(req, res, next);
  }
);

// Get applications by job (employer-scoped)
router.get(
  "/job/:jobId",
  requireRole("EMPLOYER", "ADMIN"),
  (req, res, next) => {
    (req as any).query = { ...(req as any).query, jobId: req.params.jobId };
    return jobApplicationController.findAll(req, res, next);
  }
);

// Legacy URL helpers
router.put("/", (req, res, next) => {
  const idToUpdate = req.body?.id || req.body?.applicationId || req.query?.id;
  if (idToUpdate) {
    (req as any).params = { id: String(idToUpdate) };
    return jobApplicationController.update(req, res, next);
  }
  res.status(400).json({
    success: false,
    message: 'To update an application, please provide an ID in the URL path (e.g. PUT /api/v1/job-applications/app_9001) or include "id" in the request body.',
  });
});

router.patch("/", (req, res, next) => {
  const idToUpdate = req.body?.id || req.body?.applicationId || req.query?.id;
  if (idToUpdate) {
    (req as any).params = { id: String(idToUpdate) };
    return jobApplicationController.update(req, res, next);
  }
  res.status(400).json({
    success: false,
    message: 'To update an application, please provide an ID in the URL path (e.g. PATCH /api/v1/job-applications/app_9001) or include "id" in the request body.',
  });
});

router.delete("/", (req, res, next) => {
  const idToDelete = req.body?.id || req.query?.id;
  if (idToDelete) {
    (req as any).params = { id: String(idToDelete) };
    return jobApplicationController.delete(req, res, next);
  }
  res.status(400).json({
    success: false,
    message: 'To delete an application, please provide an ID in the URL path (e.g. DELETE /api/v1/job-applications/app_9001) or in the request body.',
  });
});

// Single application details
router.get("/:id", requireRole("CANDIDATE", "EMPLOYER", "ADMIN"), (req, res, next) => {
  return jobApplicationController.findById(req, res, next);
});

// Update application
router.put("/:id", requireRole("CANDIDATE", "EMPLOYER", "ADMIN"), (req, res, next) => {
  return jobApplicationController.update(req, res, next);
});

router.patch("/:id", requireRole("CANDIDATE", "EMPLOYER", "ADMIN"), validate(updateJobApplicationSchema), (req, res, next) => {
  return jobApplicationController.update(req, res, next);
});

// Delete / Withdraw application
router.delete("/:id", requireRole("CANDIDATE", "EMPLOYER", "ADMIN"), (req, res, next) => {
  return jobApplicationController.delete(req, res, next);
});

export const jobApplicationRoutes = router;

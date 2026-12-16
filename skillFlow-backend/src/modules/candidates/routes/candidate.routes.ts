import { Router } from "express";
import multer from "multer";
import { authGuard } from "../../../middlewares/auth.middleware.js";
import { requireRole } from "../../../middlewares/role.middleware.js";
import { validate } from "../../../middlewares/validation.middleware.js";
import { candidateController } from "../controllers/candidate.controller.js";
import {
  updateProfileSchema, 
  createEducationSchema,
  updateEducationSchema,
  createLanguageSchema,
  updateLanguageSchema,
  createExperienceSchema,
  updateExperienceSchema,
  createProjectSchema,
  updateProjectSchema,
  createCertificationSchema,
  updateCertificationSchema,
  assignSkillsSchema,
} from "../schemas/candidate.schema.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

const candidateRouter = Router();

// Apply authGuard to all candidate routes
candidateRouter.use(authGuard);

// --- Backward Compatibility / Basic Profile ---
candidateRouter.get("/me", requireRole("CANDIDATE"), candidateController.getMyProfile);
candidateRouter.get("/profile", requireRole("CANDIDATE"), candidateController.getBasicProfile);
candidateRouter.patch("/profile", requireRole("CANDIDATE"), validate(updateProfileSchema), candidateController.updateBasicProfile);
candidateRouter.put("/profile", requireRole("CANDIDATE"), validate(updateProfileSchema), candidateController.updateBasicProfile);

// --- Education ---
candidateRouter.post("/education", requireRole("CANDIDATE"), validate(createEducationSchema), candidateController.addEducation);
candidateRouter.get("/education", requireRole("CANDIDATE"), candidateController.getEducation);
candidateRouter.patch("/education/:educationId", requireRole("CANDIDATE"), validate(updateEducationSchema), candidateController.updateEducation);
candidateRouter.delete("/education/:educationId", requireRole("CANDIDATE"), candidateController.deleteEducation);

// --- Languages ---
candidateRouter.post("/languages", requireRole("CANDIDATE"), validate(createLanguageSchema), candidateController.addLanguage);
candidateRouter.get("/languages", requireRole("CANDIDATE"), candidateController.getLanguages);
candidateRouter.patch("/languages/:languageId", requireRole("CANDIDATE"), validate(updateLanguageSchema), candidateController.updateLanguage);
candidateRouter.delete("/languages/:languageId", requireRole("CANDIDATE"), candidateController.deleteLanguage);

// --- Experience / Internship ---
candidateRouter.post("/experience", requireRole("CANDIDATE"), validate(createExperienceSchema), candidateController.addExperience);
candidateRouter.get("/experience", requireRole("CANDIDATE"), candidateController.getExperiences);
candidateRouter.patch("/experience/:experienceId", requireRole("CANDIDATE"), validate(updateExperienceSchema), candidateController.updateExperience);
candidateRouter.delete("/experience/:experienceId", requireRole("CANDIDATE"), candidateController.deleteExperience);

// --- Projects ---
candidateRouter.post("/projects", requireRole("CANDIDATE"), validate(createProjectSchema), candidateController.addProject);
candidateRouter.get("/projects", requireRole("CANDIDATE"), candidateController.getProjects);
candidateRouter.patch("/projects/:projectId", requireRole("CANDIDATE"), validate(updateProjectSchema), candidateController.updateProject);
candidateRouter.delete("/projects/:projectId", requireRole("CANDIDATE"), candidateController.deleteProject);

// --- Certifications ---
candidateRouter.post("/certifications", requireRole("CANDIDATE"), validate(createCertificationSchema), candidateController.addCertification);
candidateRouter.get("/certifications", requireRole("CANDIDATE"), candidateController.getCertifications);
candidateRouter.patch("/certifications/:certificationId", requireRole("CANDIDATE"), validate(updateCertificationSchema), candidateController.updateCertification);
candidateRouter.delete("/certifications/:certificationId", requireRole("CANDIDATE"), candidateController.deleteCertification);

// --- Candidate Skills ---
candidateRouter.get("/skills", requireRole("CANDIDATE"), candidateController.getCandidateSkills);
candidateRouter.post("/skills", requireRole("CANDIDATE"), validate(assignSkillsSchema), candidateController.assignCandidateSkills);
candidateRouter.delete("/skills/:skillId", requireRole("CANDIDATE"), candidateController.deleteCandidateSkill);

// --- Resume ---
candidateRouter.post("/resume", requireRole("CANDIDATE"), upload.single("resume"), candidateController.uploadResume);
candidateRouter.get("/resume", requireRole("CANDIDATE"), candidateController.getResume);
candidateRouter.delete("/resume", requireRole("CANDIDATE"), candidateController.deleteResume);
candidateRouter.post("/resume/generate", requireRole("CANDIDATE"), candidateController.generateResumePdf);

// --- My Applications ---
candidateRouter.get("/applications", requireRole("CANDIDATE"), (req, res, next) => {
  candidateController.getMyApplications(req as any, res).catch(next);
});

// --- Complete View Profile ---

candidateRouter.get("/:candidateId/profile", requireRole("CANDIDATE", "EMPLOYER", "ADMIN"), candidateController.getCompleteProfile);

export { candidateRouter };
import { Router } from "express";
import { SkillController } from "../controllers/skill.controller.js";
import { authGuard } from "../../../middlewares/auth.middleware.js";
import { requireRole } from "../../../middlewares/role.middleware.js";
import { validate } from "../../../middlewares/validation.middleware.js";
import { createSkillSchema, updateSkillSchema } from "../schemas/skill.schema.js";

const router = Router();

const skillController = new SkillController();

router.get("/", skillController.getAllSkills);
router.get("/:skillId", skillController.getSkillById);
router.post("/", authGuard, requireRole("ADMIN"), validate(createSkillSchema), skillController.createSkill);
router.patch("/:skillId", authGuard, requireRole("ADMIN"), validate(updateSkillSchema), skillController.updateSkill);
router.delete("/:skillId", authGuard, requireRole("ADMIN"), skillController.deleteSkill);

export const skillRouter = router;

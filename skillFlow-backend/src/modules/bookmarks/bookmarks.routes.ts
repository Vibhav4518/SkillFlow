import { Router, type Request, type Response, type NextFunction } from "express";
import { bookmarksController } from "./bookmarks.controller.js";
import { authGuard } from "../../middlewares/auth.middleware.js";
import { ForbiddenError } from "../../errors/app.error.js";

function denyEmployerBookmarks(req: Request, _res: Response, next: NextFunction) {
  const role = String((req as any).user?.role || "").toUpperCase();
  if (role === "EMPLOYER") {
    return next(new ForbiddenError("Bookmarks are only available for candidates"));
  }
  return next();
}

const router = Router();

router.use(authGuard);
router.use(denyEmployerBookmarks);

router.get("/", bookmarksController.getBookmarks);
router.post("/toggle", bookmarksController.toggleBookmark);
router.get("/check", bookmarksController.checkBookmark);
router.delete("/:id", bookmarksController.deleteBookmark);

export const bookmarksRouter = router;

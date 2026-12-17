import fs from "node:fs";
import path from "node:path";
import express, {type Express, type Request, type Response,} from "express";
import compression from "compression";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { prisma } from "./infrastructure/database/db.client.js";

import { env } from "./config/env.config.js";
import { authRouter } from "./modules/auth/index.js";
import { userRoutes } from "./modules/users/index.js";
import { candidateRouter } from "./modules/candidates/index.js";
import { companyRouter, employerProfileRouter, employerRouter } from "./modules/companies/index.js";
import { skillRouter } from "./modules/skills/index.js";
import { jobRouter } from "./modules/jobs/index.js";
import { jobApplicationRoutes } from "./modules/jobApplication/index.js";
import { adminRoutes } from "./modules/admin/index.js";
import { notificationsRouter } from "./modules/notifications/index.js";
import { contactRouter } from "./modules/contact/index.js";
import { bookmarksRouter } from "./modules/bookmarks/index.js";

import { globalErrorHandler } from "./middlewares/error.middleware.js";

// Security middleware

export const app: Express = express();

app.set('trust proxy', 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(compression());

const allowedOrigins = env.CORS_ORIGIN ? env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean) : [];
const defaultProdOrigins = ['https://skillflow-frontend-blush.vercel.app'];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1):(3000|3001|3002|5173)$/.test(origin);
      if (
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(origin) ||
        defaultProdOrigins.includes(origin) ||
        isLocalhost
      ) {
        return callback(null, true);
      }
      if (env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve persisted PDF resumes from disk or Neon PostgreSQL so links survive redeploys
app.get("/uploads/resumes/:filename", async (req: Request, res: Response) => {
  try {
    const rawName = String(req.params.filename || "");
    const safeName = path.basename(rawName);
    if (!safeName || safeName !== rawName) {
      res.status(400).json({ success: false, message: "Invalid filename" });
      return;
    }

    const diskPath = path.join(process.cwd(), "uploads", "resumes", safeName);
    res.setHeader("Cache-Control", "public, max-age=86400");
    if (fs.existsSync(diskPath)) {
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);
      res.sendFile(diskPath);
      return;
    }

    const dbFile = await prisma.resumeFile.findUnique({ where: { filename: safeName } });
    if (!dbFile) {
      res.status(404).json({ success: false, message: "Resume file not found" });
      return;
    }

    res.setHeader("Content-Type", dbFile.mimeType || "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${(dbFile.originalName || safeName).replace(/"/g, "")}"`
    );
    res.send(Buffer.from(dbFile.data));
  } catch {
    res.status(500).json({ success: false, message: "Failed to load resume file" });
  }
});

app.use("/uploads", express.static("uploads", { maxAge: "1d" }));

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API Routes

app.use("/auth", authRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/candidate", candidateRouter);
app.use("/api/v1/companies", companyRouter);
app.use("/api/v1/employer-profile", employerProfileRouter);
app.use("/api/v1/employer", employerRouter);
app.use("/api/v1/skills", skillRouter);
app.use("/api/v1/jobs", jobRouter);
app.use("/api/v1/job-applications", jobApplicationRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/notifications", notificationsRouter);
app.use("/api/v1/contact", contactRouter);
app.use("/api/v1/bookmarks", bookmarksRouter);


// Global Error Handler

app.use(globalErrorHandler);
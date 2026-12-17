import { type Request, type Response, type NextFunction } from "express";
import {CompanyService, type ICompanyService,} from "../services/company.service.js";
import type {CreateCompanyDTO, UpdateCompanyDTO, UpdateCompanyVerificationDTO,} from "../dtos/company.dto.js";
import { ForbiddenError } from "../../../errors/app.error.js";
import { prisma } from "../../../infrastructure/database/lib/prisma.js";

type CompanyParams = {
  companyId: string;
};

async function assertCompanyOwnership(req: any, companyId: string): Promise<void> {
  const user = req.user;
  if (!user) return;
  const role = String(user.role || "").toUpperCase();
  if (role === "ADMIN") return;
  const userId = user.userId || user.id;
  if (!userId) throw new ForbiddenError("Authentication required");
  const profile = await prisma.employerProfile.findUnique({ where: { userId } });
  if (!profile || profile.companyId !== companyId) {
    throw new ForbiddenError("Access denied. You can only manage your own company");
  }
}

export class CompanyController {
  constructor(
    private readonly companyService: ICompanyService = new CompanyService(),
  ) { }

  createCompany = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const dto: CreateCompanyDTO = req.body;

      const company = await this.companyService.createCompany(dto);

      res.status(201).json({
        success: true,
        message: "Company created successfully",
        data: company,
      });
    } catch (error) {
      next(error);
    }
  };

  getCompanyById = async (
    req: Request<CompanyParams>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { companyId } = req.params;

      const company = await this.companyService.getCompanyById(companyId);

      res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=120");
      res.status(200).json({
        success: true,
        message: "Company fetched successfully",
        data: company,
      });
    } catch (error) {
      next(error);
    }
  };

  getAllCompanies = async (
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const companies = await this.companyService.getAllCompanies();

      res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=120");
      res.status(200).json({
        success: true,
        message: "Companies fetched successfully",
        data: companies,
      });
    } catch (error) {
      next(error);
    }
  };

  updateCompany = async (
    req: Request<CompanyParams>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { companyId } = req.params;
      await assertCompanyOwnership(req, companyId);

      const dto: UpdateCompanyDTO = req.body;

      const company = await this.companyService.updateCompany(companyId, dto);

      res.status(200).json({
        success: true,
        message: "Company updated successfully",
        data: company,
      });
    } catch (error) {
      next(error);
    }
  };

  updateVerificationStatus = async (
    req: Request<CompanyParams>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { companyId } = req.params;

      const dto: UpdateCompanyVerificationDTO = req.body;

      const company = await this.companyService.updateVerificationStatus(
        companyId,
        dto,
      );

      res.status(200).json({
        success: true,
        message: "Company verification status updated successfully",
        data: company,
      });
    } catch (error) {
      next(error);
    }
  };

  deleteCompany = async (
    req: Request<CompanyParams>,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { companyId } = req.params;
      await assertCompanyOwnership(req, companyId);

      await this.companyService.deleteCompany(companyId);

      res.status(200).json({
        success: true,
        message: "Company deleted successfully",
        data: null,
      });
    } catch (error) {
      next(error);
    }
  };

  addCompanyEmployer = async (
    req: any,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const userId = req.user?.userId || req.user?.id;
      const profile = await (this.companyService as any).addCompanyEmployer(userId, req.body);
      res.status(201).json({
        success: true,
        message: "Employer account created successfully for your company",
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  };

  getCompanyEmployers = async (
    req: any,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const userId = req.user?.userId || req.user?.id;
      const employers = await (this.companyService as any).getCompanyEmployers(userId);
      res.status(200).json({
        success: true,
        data: employers,
      });
    } catch (error) {
      next(error);
    }
  };

  toggleEmployerStatus = async (
    req: any,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const userId = req.user?.userId || req.user?.id;
      const { employerProfileId } = req.params;
      const { isActive } = req.body;
      const updated = await (this.companyService as any).toggleEmployerStatus(userId, employerProfileId, isActive);
      res.status(200).json({
        success: true,
        message: `Employer status updated to ${isActive ? 'Active' : 'Inactive'}`,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  };
}

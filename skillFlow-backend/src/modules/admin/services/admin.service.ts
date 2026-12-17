import { prisma } from '../../../infrastructure/database/db.client.js';
import { notificationsService } from '../../notifications/notifications.service.js';
import { ConflictError, NotFoundError } from '../../../errors/app.error.js';
import bcrypt from 'bcrypt';

export const adminService = {
  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      userGroups,
      companyGroups,
      jobGroups,
      applicationGroups,
      applicationsToday,
      contactMessagesCount,
      notificationsCount,
      recentUsers,
      recentJobs,
      recentApplications,
    ] = await Promise.all([
      prisma.user.groupBy({ by: ['role'], _count: { _all: true } }),
      prisma.company.groupBy({ by: ['verificationStatus'], where: { deletedAt: null }, _count: { _all: true } }),
      prisma.job.groupBy({ by: ['status'], where: { deletedAt: null }, _count: { _all: true } }),
      prisma.jobApplication.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.jobApplication.count({ where: { appliedAt: { gte: today } } }),
      prisma.contactMessage.count(),
      prisma.notification.count(),
      prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          createdAt: true,
          candidateProfile: { select: { profilePhotoUrl: true } },
          employerProfile: { select: { profilePhotoUrl: true } },
        },
      }),
      prisma.job.findMany({ where: { deletedAt: null }, take: 5, orderBy: { createdAt: 'desc' }, include: { company: true } }),
      prisma.jobApplication.findMany({ take: 5, orderBy: { appliedAt: 'desc' }, include: { job: { include: { company: true } }, candidate: { include: { user: true } } } }),
    ]);

    const userByRole: Record<string, number> = {};
    let totalUsers = 0;
    for (const g of userGroups) {
      userByRole[g.role] = g._count._all;
      totalUsers += g._count._all;
    }

    const companyByStatus: Record<string, number> = {};
    let totalCompanies = 0;
    for (const g of companyGroups) {
      companyByStatus[g.verificationStatus] = g._count._all;
      totalCompanies += g._count._all;
    }

    const jobByStatus: Record<string, number> = {};
    let totalJobs = 0;
    for (const g of jobGroups) {
      jobByStatus[g.status] = g._count._all;
      totalJobs += g._count._all;
    }

    const appByStatus: Record<string, number> = {};
    let totalApplications = 0;
    for (const g of applicationGroups) {
      appByStatus[g.status] = g._count._all;
      totalApplications += g._count._all;
    }

    const totalCandidates = userByRole.CANDIDATE || 0;
    const totalEmployers = userByRole.EMPLOYER || 0;
    const totalAdmins = userByRole.ADMIN || 0;
    const verifiedCompanies = companyByStatus.VERIFIED || 0;
    const pendingCompanies = companyByStatus.PENDING || 0;
    const publishedJobs = jobByStatus.PUBLISHED || 0;
    const draftJobs = jobByStatus.DRAFT || 0;
    const closedJobs = jobByStatus.CLOSED || 0;
    const appliedApplications = appByStatus.APPLIED || 0;
    const inProgressApplications = appByStatus.IN_PROGRESS || 0;
    const shortlistedApplications = appByStatus.SHORTLISTED || 0;
    const interviewApplications = appByStatus.INTERVIEW || 0;
    const selectedCandidates = appByStatus.SELECTED || 0;
    const rejectedApplications = appByStatus.REJECTED || 0;
    const withdrawnApplications = appByStatus.WITHDRAWN || 0;

    return {
      totalUsers,
      totalCandidates,
      totalEmployers,
      totalAdmins,
      totalCompanies,
      verifiedCompanies,
      pendingCompanies,
      totalJobs,
      activeJobs: publishedJobs,
      publishedJobs,
      draftJobs,
      closedJobs,
      totalApplications,
      applied: appliedApplications,
      inProgress: inProgressApplications,
      shortlisted: shortlistedApplications,
      interview: interviewApplications,
      inProgressApplications,
      applicationsToday,
      selectedCandidates,
      selected: selectedCandidates,
      rejectedApplications,
      rejected: rejectedApplications,
      withdrawn: withdrawnApplications,
      contactMessages: contactMessagesCount,
      notifications: notificationsCount,
      recentUsers: recentUsers.map((u) => ({
        ...u,
        profilePhotoUrl: u.candidateProfile?.profilePhotoUrl || u.employerProfile?.profilePhotoUrl || null,
      })),
      recentJobs,
      recentApplications,
    };
  },

  async getUsers(query: { page?: number; limit?: number; role?: string; search?: string }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.role) where.role = query.role as any;
    if (query.search) {
      where.OR = [
        { fullName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          fullName: true,
          role: true,
          createdAt: true,
          updatedAt: true,
          candidateProfile: { select: { id: true, headline: true, location: true, profilePhotoUrl: true } },
          employerProfile: { select: { id: true, designation: true, profilePhotoUrl: true, company: { select: { id: true, name: true, logoUrl: true } } } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async deleteUser(userId: string, adminId?: string) {
    const res = await prisma.user.delete({ where: { id: userId } });
    await this.logAudit({ actorId: adminId, action: "USER_DELETED", entity: "User", entityId: userId });
    return res;
  },

  async createAdmin(data: { fullName: string; email: string; password?: string }, adminId?: string) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new ConflictError("User with this email already exists");
    }
    const passwordHash = await bcrypt.hash(data.password || "Admin@12345", 10);
    const created = await prisma.user.create({
      data: {
        fullName: data.fullName,
        email: data.email,
        passwordHash,
        role: "ADMIN" as any,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
      },
    });
    await this.logAudit({ actorId: adminId, action: "ADMIN_CREATED", entity: "User", entityId: created.id });
    return created;
  },

  async updateUser(userId: string, data: { fullName?: string; email?: string; role?: string }, adminId?: string) {
    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.fullName && { fullName: data.fullName }),
        ...(data.email && { email: data.email }),
        ...(data.role && { role: data.role as any }),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
      },
    });
    await this.logAudit({ actorId: adminId, action: "USER_UPDATED", entity: "User", entityId: userId });
    return updated;
  },

  async bulkDeleteJobs(jobIds: string[], adminId?: string) {
    await prisma.job.deleteMany({
      where: { id: { in: jobIds } },
    });
    await this.logAudit({ actorId: adminId, action: "BULK_JOBS_DELETED", entity: "Job", entityId: jobIds.join(",") });
    return { count: jobIds.length };
  },

  async bulkDeleteApplications(applicationIds: string[], adminId?: string) {
    await prisma.jobApplication.deleteMany({
      where: { id: { in: applicationIds } },
    });
    await this.logAudit({ actorId: adminId, action: "BULK_APPLICATIONS_DELETED", entity: "JobApplication", entityId: applicationIds.join(",") });
    return { count: applicationIds.length };
  },

  async getCompanies(query: { page?: number; limit?: number; status?: string; search?: string }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };
    if (query.status) where.verificationStatus = query.status as any;
    if (query.search) {
      where.name = { contains: query.search, mode: 'insensitive' };
    }

    const [items, total] = await Promise.all([
      prisma.company.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { jobs: true, employers: true } },
        },
      }),
      prisma.company.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async verifyCompany(id: string, status: any, rejectionReason?: string, adminId?: string) {
    const normStatus = String(status).toUpperCase();
    const targetStatus = (normStatus === "APPROVED" || normStatus === "VERIFIED") ? "VERIFIED" : normStatus === "SUSPENDED" ? "SUSPENDED" : normStatus === "REJECTED" ? "REJECTED" : "PENDING";
    const updated = await prisma.company.update({
      where: { id },
      data: {
        verificationStatus: targetStatus as any,
        rejectionReason: targetStatus === "REJECTED" ? (rejectionReason || "Verification details did not meet criteria.") : null,
      },
    });

    const employers = await prisma.employerProfile.findMany({
      where: { companyId: id },
      select: { userId: true },
    });
    for (const emp of employers) {
      await notificationsService.createNotification({
        userId: emp.userId,
        type: "COMPANY_VERIFICATION_UPDATED",
        title: `Company Verification ${targetStatus}`,
        message: `Your company '${updated.name}' verification status is now ${targetStatus}.`,
        metadata: { companyId: id, status: targetStatus, rejectionReason },
      }).catch(() => {});
    }

    await this.logAudit({ actorId: adminId, action: `COMPANY_${targetStatus}`, entity: "Company", entityId: id });
    return updated;
  },

  async deleteCompany(id: string, adminId?: string) {
    const res = await prisma.company.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    await this.logAudit({ actorId: adminId, action: "COMPANY_DELETED", entity: "Company", entityId: id });
    return res;
  },

  async bulkDeleteCompanies(ids: string[], adminId?: string) {
    await prisma.company.updateMany({
      where: { id: { in: ids } },
      data: { deletedAt: new Date() },
    });
    await this.logAudit({ actorId: adminId, action: "BULK_COMPANIES_DELETED", entity: "Company", entityId: ids.join(",") });
    return { count: ids.length };
  },

  async getJobs(query: { page?: number; limit?: number; status?: string; search?: string }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };
    if (query.status) where.status = query.status as any;
    if (query.search) {
      where.title = { contains: query.search, mode: 'insensitive' };
    }

    const [items, total] = await Promise.all([
      prisma.job.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          company: true,
          category: true,
          _count: { select: { applications: true } },
        },
      }),
      prisma.job.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async updateJobStatus(id: string, status: any, adminId?: string) {
    const res = await prisma.job.update({
      where: { id },
      data: { status },
      include: { createdByEmployer: { select: { userId: true } } },
    });
    if (res.createdByEmployer?.userId) {
      await notificationsService.createNotification({
        userId: res.createdByEmployer.userId,
        type: "JOB_STATUS_UPDATED",
        title: `Job ${status}`,
        message: `Your job listing '${res.title}' status is now ${status}.`,
        metadata: { jobId: id, status },
      }).catch(() => {});
    }
    await this.logAudit({ actorId: adminId, action: "JOB_STATUS_UPDATED", entity: "Job", entityId: id, metadata: { status } });
    return res;
  },

  async deleteJob(id: string, adminId?: string) {
    const res = await prisma.job.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    await this.logAudit({ actorId: adminId, action: "JOB_DELETED", entity: "Job", entityId: id });
    return res;
  },

  async getApplications(query: { page?: number; limit?: number; status?: string; jobId?: string }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.status) where.status = query.status as any;
    if (query.jobId) where.jobId = query.jobId;

    const [items, total] = await Promise.all([
      prisma.jobApplication.findMany({
        where,
        skip,
        take: limit,
        orderBy: { appliedAt: 'desc' },
        include: {
          job: { include: { company: true } },
          candidate: { include: { user: true, skills: { include: { skill: true } } } },
          statusHistory: { orderBy: { createdAt: 'desc' } },
        },
      }),
      prisma.jobApplication.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async updateApplicationStatus(applicationId: string, status: any, changedById: string, reason?: string) {
    const application = await prisma.jobApplication.findUnique({
      where: { id: applicationId },
      include: { candidate: { include: { user: true } }, job: true },
    });

    if (!application) throw new NotFoundError('Application not found');

    const updated = await prisma.jobApplication.update({
      where: { id: applicationId },
      data: {
        status,
        statusUpdatedAt: new Date(),
        statusHistory: {
          create: {
            fromStatus: application.status,
            toStatus: status,
            changedById,
            changedByRole: 'ADMIN',
            reason: reason || 'Updated by Administrator',
            automated: false,
          },
        },
      },
    });

    // Notify candidate
    await prisma.notification.create({
      data: {
        userId: application.candidate.userId,
        type: 'APPLICATION_STATUS_UPDATE',
        title: 'Application Status Updated',
        message: 'Your application for "' + application.job.title + '" has been updated to ' + status + '.',
        metadata: { applicationId, jobId: application.jobId, newStatus: status },
      },
    });

    await this.logAudit({ actorId: changedById, action: `APPLICATION_${status}`, entity: "JobApplication", entityId: applicationId });

    return updated;
  },

  async logAudit(data: { actorId?: string; action: string; entity: string; entityId: string; metadata?: any }) {
    try {
      await prisma.auditLog.create({
        data: {
          actorId: data.actorId || "ADMIN",
          action: data.action,
          entity: data.entity,
          entityId: data.entityId,
          metadata: data.metadata || {},
        },
      });
    } catch {
      // Ignore logging failures
    }
  },

  async getAuditLogs(query: { page?: number; limit?: number; action?: string; entity?: string; search?: string }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.action) where.action = { contains: query.action, mode: 'insensitive' };
    if (query.entity) where.entity = { contains: query.entity, mode: 'insensitive' };
    if (query.search) {
      where.OR = [
        { action: { contains: query.search, mode: 'insensitive' } },
        { entity: { contains: query.search, mode: 'insensitive' } },
        { entityId: { contains: query.search, mode: 'insensitive' } },
        { actorId: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async getSkills(query: { page?: number; limit?: number; search?: string }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 50;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.search) {
      where.name = { contains: query.search, mode: 'insensitive' };
    }

    const [items, total] = await Promise.all([
      prisma.skill.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: { candidateSkills: true, jobSkills: true },
          },
        },
      }),
      prisma.skill.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async createSkill(name: string, adminId?: string) {
    const trimmed = name.trim();
    const existing = await prisma.skill.findFirst({
      where: { name: { equals: trimmed, mode: 'insensitive' } },
    });
    if (existing) return existing;

    const created = await prisma.skill.create({ data: { name: trimmed } });
    await this.logAudit({ actorId: adminId, action: "SKILL_CREATED", entity: "Skill", entityId: created.id });
    return created;
  },

  async updateSkill(id: string, name: string, adminId?: string) {
    const trimmed = name.trim();
    const updated = await prisma.skill.update({
      where: { id },
      data: { name: trimmed },
    });
    await this.logAudit({ actorId: adminId, action: "SKILL_UPDATED", entity: "Skill", entityId: id });
    return updated;
  },

  async deleteSkill(id: string, adminId?: string) {
    const deleted = await prisma.skill.delete({ where: { id } });
    await this.logAudit({ actorId: adminId, action: "SKILL_DELETED", entity: "Skill", entityId: id });
    return deleted;
  }
};


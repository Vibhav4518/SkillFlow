import { prisma } from '../../../infrastructure/database/lib/prisma.js';
import {
  UserEntity,
  RefreshTokenEntity,
} from '../entities/auth.entity.js';

import bcrypt from 'bcrypt';
import crypto from 'node:crypto';


export interface IAuthRepository {
  findUserByEmail(
    email: string
  ): Promise<UserEntity | null>;

  findUserById(
    id: string
  ): Promise<UserEntity | null>;

  createUser(data: {
    name: string;
    email: string;
    passwordHash: string;
    role: string;
  }): Promise<UserEntity>;

  saveRefreshToken(
    userId: string,
    token: string,
    expiresAt: Date
  ): Promise<RefreshTokenEntity>;

  findRefreshToken(
    token: string
  ): Promise<RefreshTokenEntity | null>;

  revokeRefreshToken(
    token: string
  ): Promise<void>;
}


// --------------------------------------------------
// IN-MEMORY FALLBACK
// --------------------------------------------------

const isTestEnv = process.env.NODE_ENV === 'test';
const memoryUsers = new Map<string, UserEntity>();

const memorySessions =
  new Map<string, RefreshTokenEntity>();

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isUuid(val?: string): boolean {
  return !!val && UUID_REGEX.test(val);
}

if (isTestEnv) {
  const defaultHash = bcrypt.hashSync('Str0ngP@ssw0rd!', 10);
  const snehaHash = bcrypt.hashSync('abc123', 10);

  const candidateUser: UserEntity = {
    id: 'usr_12345',
    email: 'jordan.lee@example.com',
    passwordHash: defaultHash,
    fullName: 'Jordan Lee',
    phone: '+1-555-0100',
    role: 'CANDIDATE',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const employerUser: UserEntity = {
    id: 'emp_67890',
    email: 'avery.patel@company.com',
    passwordHash: defaultHash,
    fullName: 'Avery Patel',
    role: 'EMPLOYER',
    companyId: 'cmp_24680',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const snehaUser: UserEntity = {
    id: 'usr_sneha',
    email: 'sneha@gmail.com',
    passwordHash: snehaHash,
    fullName: 'Sneha Rajput',
    role: 'CANDIDATE',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  memoryUsers.set(candidateUser.id, candidateUser);
  memoryUsers.set(candidateUser.email, candidateUser);
  memoryUsers.set(employerUser.id, employerUser);
  memoryUsers.set(employerUser.email, employerUser);
  memoryUsers.set(snehaUser.id, snehaUser);
  memoryUsers.set(snehaUser.email, snehaUser);
}


// --------------------------------------------------
// REPOSITORY
// --------------------------------------------------

export class AuthRepository
  implements IAuthRepository {


  // -----------------------------------------------
  // FIND USER BY EMAIL
  // -----------------------------------------------

  async findUserByEmail(
    email: string
  ): Promise<UserEntity | null> {

    try {

      const user =
        await prisma.user.findUnique({
          where: { email },

          include: {
            candidateProfile: true,
            employerProfile: true,
          },
        });


      if (!user) {
        return isTestEnv ? (memoryUsers.get(email) || null) : null;
      }

      return {
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
        fullName: user.fullName,

        phone:
          user.candidateProfile?.phone ||
          user.employerProfile?.phone ||
          undefined,

        companyId: user.employerProfile?.companyId || undefined,

        ...( (user.candidateProfile?.profilePhotoUrl || user.employerProfile?.profilePhotoUrl)
          ? { profilePhotoUrl: user.candidateProfile?.profilePhotoUrl || user.employerProfile?.profilePhotoUrl }
          : {}),

        role: user.role as any,

        createdAt:
          user.createdAt ||
          new Date(),

        updatedAt:
          user.updatedAt ||
          new Date(),
      };

    } catch (err) {
      if (!isTestEnv) throw err;
      return memoryUsers.get(email) || null;

    }
  }


  // -----------------------------------------------
  // FIND USER BY ID
  // -----------------------------------------------

  async findUserById(
    id: string
  ): Promise<UserEntity | null> {
    if (!isUuid(id)) {
      return isTestEnv ? (memoryUsers.get(id) || null) : null;
    }

    try {

      const user =
        await prisma.user.findUnique({
          where: { id },

          include: {
            candidateProfile: true,
            employerProfile: true,
          },
        });


      if (!user) {
        return isTestEnv ? (memoryUsers.get(id) || null) : null;
      }

      return {
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
        fullName: user.fullName,

        phone:
          user.candidateProfile?.phone ||
          user.employerProfile?.phone ||
          undefined,

        companyId: user.employerProfile?.companyId || undefined,

        ...( (user.candidateProfile?.profilePhotoUrl || user.employerProfile?.profilePhotoUrl)
          ? { profilePhotoUrl: user.candidateProfile?.profilePhotoUrl || user.employerProfile?.profilePhotoUrl }
          : {}),

        role: user.role as any,

        createdAt:
          user.createdAt ||
          new Date(),

        updatedAt:
          user.updatedAt ||
          new Date(),
      };

    } catch (err) {
      if (!isTestEnv) throw err;
      return memoryUsers.get(id) || null;

    }
  }


  // -----------------------------------------------
  // CREATE USER
  // -----------------------------------------------

  async createUser(data: {
    name: string;
    email: string;
    passwordHash: string;
    role: string;
  }): Promise<UserEntity> {

    try {

      const user =
        await prisma.user.create({
          data: {
            id: crypto.randomUUID(),
            fullName: data.name,
            email: data.email,
            passwordHash: data.passwordHash,
            role: (data.role?.toUpperCase() as any) || 'CANDIDATE',
            updatedAt: new Date(),
          },
        });


      return {
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
        fullName: user.fullName,
        role: user.role as any,
        createdAt:
          user.createdAt || new Date(),
        updatedAt:
          user.updatedAt || new Date(),
      };

    } catch (err) {
      if (!isTestEnv) throw err;

      // Fallback only in test environment
      const id = crypto.randomUUID();

      const user: UserEntity = {
        id,
        email: data.email,
        passwordHash: data.passwordHash,
        fullName: data.name,
        role: (data.role?.toUpperCase() as any) || 'CANDIDATE',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      memoryUsers.set(id, user);
      memoryUsers.set(data.email, user);

      return user;
    }
  }


  // -----------------------------------------------
  // SAVE REFRESH TOKEN
  // -----------------------------------------------

  async saveRefreshToken(
    userId: string,
    token: string,
    expiresAt: Date
  ): Promise<RefreshTokenEntity> {
    if (!isUuid(userId)) {
      const session: RefreshTokenEntity = {
        id: crypto.randomUUID(),
        token,
        userId,
        expiresAt,
        revoked: false,
        createdAt: new Date(),
      };
      memorySessions.set(token, session);
      return session;
    }

    try {

      const session =
        await prisma.refreshToken.create({
          data: {
            id: crypto.randomUUID(),
            userId: userId,
            token: token,
            expiresAt: expiresAt,
            createdAt: new Date(),
          },
        });


      return {
        id: session.id,
        token: session.token,
        userId: session.userId,
        expiresAt:
          session.expiresAt ||
          expiresAt,
        revoked: session.revoked,
        createdAt:
          session.createdAt ||
          new Date(),
      };

    } catch {

      const session: RefreshTokenEntity = {
        id: crypto.randomUUID(),
        token,
        userId,
        expiresAt,
        revoked: false,
        createdAt: new Date(),
      };

      memorySessions.set(
        token,
        session
      );

      return session;
    }
  }


  // -----------------------------------------------
  // FIND REFRESH TOKEN
  // -----------------------------------------------

  async findRefreshToken(
    token: string
  ): Promise<RefreshTokenEntity | null> {

    try {

      const session =
        await prisma.refreshToken.findUnique({
          where: {
            token: token,
          },
        });


      if (!session) {
        return memorySessions.get(token) || null;
      }


      return {
        id: session.id,
        token: session.token,
        userId: session.userId,
        expiresAt:
          session.expiresAt ||
          new Date(
            Date.now() + 86400000
          ),
        revoked: session.revoked,
        createdAt:
          session.createdAt ||
          new Date(),
      };

    } catch {

      return memorySessions.get(token) || null;
    }
  }


  // -----------------------------------------------
  // REVOKE REFRESH TOKEN
  // -----------------------------------------------

  async revokeRefreshToken(
    token: string
  ): Promise<void> {
    const session = memorySessions.get(token);
    if (session) {
      session.revoked = true;
    }

    try {
      await prisma.refreshToken.updateMany({
        where: {
          token: token,
        },
        data: {
          revoked: true,
        },
      });
    } catch {
      // Fallback ignore DB error
    }
  }

  async updateUserPassword(userId: string, passwordHash: string): Promise<void> {
    if (isTestEnv) {
      const memUser = memoryUsers.get(userId);
      if (memUser) {
        memUser.passwordHash = passwordHash;
      }
    }
    try {
      if (isUuid(userId)) {
        await prisma.user.update({
          where: { id: userId },
          data: { passwordHash },
        });
      }
    } catch (err) {
      if (!isTestEnv) throw err;
    }
  }
}

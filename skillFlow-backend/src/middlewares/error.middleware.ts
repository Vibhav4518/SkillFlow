import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/app.error.js';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { env } from '../config/env.config.js';

export function globalErrorHandler(
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void {
  // Handle Operational AppErrors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: null,
        timestamp: new Date().toISOString(),
      },
    });
    return;
  }

  // Handle Zod Validation Errors
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request payload',
        details: err.errors,
        timestamp: new Date().toISOString(),
      },
    });
    return;
  }

  // Handle malformed JSON body
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      success: false,
      error: {
        code: 'BAD_REQUEST',
        message: 'Invalid JSON payload',
        details: null,
        timestamp: new Date().toISOString(),
      },
    });
    return;
  }

  // Handle Prisma Known Request Errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2025') {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Requested record was not found',
          details: null,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }
    if (err.code === 'P2002') {
      res.status(409).json({
        success: false,
        error: {
          code: 'CONFLICT',
          message: 'A record with this unique value already exists',
          details: null,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }
    if (err.code === 'P2003' || err.code === 'P2023') {
      res.status(400).json({
        success: false,
        error: {
          code: 'BAD_REQUEST',
          message: 'Invalid identifier or reference provided',
          details: null,
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }
  }

  // Handle Unhandled Server Errors (500)
  if (env.NODE_ENV !== 'test') {
    console.error('🔥 Internal Server Error:', err);
  }

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected internal server error occurred',
      details: env.NODE_ENV === 'development' ? err.stack : null,
      timestamp: new Date().toISOString(),
    },
  });
}

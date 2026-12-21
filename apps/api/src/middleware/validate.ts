import type { Request, Response, NextFunction } from "express";
import { ZodError, type ZodTypeAny } from "zod";
import { AppError } from "../utils/errors.js";

export function validateBody(schema: ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        return next(
          new AppError(
            400,
            "VALIDATION_ERROR",
            err.errors[0]?.message ?? "Invalid request body",
            err.errors.map((e) => ({ field: e.path.join("."), message: e.message }))
          )
        );
      }
      next(err);
    }
  };
}

export function validateQuery(schema: ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      (req as Request & { validatedQuery?: unknown }).validatedQuery = schema.parse(req.query);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        return next(
          new AppError(
            400,
            "VALIDATION_ERROR",
            err.errors[0]?.message ?? "Invalid query parameters",
            err.errors.map((e) => ({ field: e.path.join("."), message: e.message }))
          )
        );
      }
      next(err);
    }
  };
}

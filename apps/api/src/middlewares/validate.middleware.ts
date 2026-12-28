import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { sendError } from '../utils/response';

export function validateRequest(schema: ZodType): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issue = result.error.issues[0];
      const path = issue?.path.map(String).join('.');
      return sendError(res, (issue?.message ?? 'Validación fallida') + (path ? ' (' + path + ')' : ''), 400);
    }
    req.body = result.data;
    next();
  };
}

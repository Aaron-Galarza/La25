import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';
import { verifyStaffToken } from '../modules/users/staff-session';

export const protect = (req: Request, res: Response, next: NextFunction) => {
  const token = /^Bearer (\S+)$/i.exec(req.get('authorization') ?? '')?.[1];
  const user = verifyStaffToken(token);
  if (!user) return sendError(res, 'No autorizado', 401);
  req.user = user;
  next();
};

export const isAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return sendError(res, 'Acceso denegado - requiere rol admin', 403);
  next();
};

export const isOwner = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'owner') return sendError(res, 'Acceso denegado - solo owner tiene permitido ver esta pantalla', 403);
  next();
};

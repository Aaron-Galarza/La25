import jwt from 'jsonwebtoken';
import { isObjectIdOrHexString } from 'mongoose';

export interface StaffIdentity {
  userId: string;
  role: 'admin' | 'owner';
}

export function verifyStaffToken(token: unknown): StaffIdentity | null {
  const secret = process.env.JWT_SECRET;
  if (typeof token !== 'string' || !secret) return null;
  try {
    const claims = jwt.verify(token, secret, { algorithms: ['HS256'] });
    if (typeof claims === 'string' || typeof claims.userId !== 'string' || !isObjectIdOrHexString(claims.userId)) return null;
    if (claims.role !== 'owner' && claims.role !== 'admin') return null;
    return { userId: claims.userId, role: claims.role };
  } catch {
    return null;
  }
}

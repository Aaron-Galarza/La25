import type { StaffIdentity } from '../modules/users/staff-session';

declare global {
  namespace Express {
    interface Request {
      user?: StaffIdentity;
    }
  }
}

export {};

import jwt from 'jsonwebtoken';
import { isObjectIdOrHexString } from 'mongoose';

const AUDIENCE = 'la25-order-receipt';

export function createOrderReceipt(orderId: string): string {
  return jwt.sign({}, process.env.JWT_SECRET as string, {
    algorithm: 'HS256', audience: AUDIENCE, subject: orderId, expiresIn: '24h',
  });
}

export function canReadReceipt(orderId: string, receipt?: string): boolean {
  const secret = process.env.JWT_SECRET;
  if (!receipt || !secret || !isObjectIdOrHexString(orderId)) return false;
  try {
    jwt.verify(receipt, secret, { algorithms: ['HS256'], audience: AUDIENCE, subject: orderId });
    return true;
  } catch {
    return false;
  }
}

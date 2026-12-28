import type { DateRange } from '../constants';
import { AppError } from './appError';

const SHOP_OFFSET = 3 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export function shopClock(now = new Date()): Date {
  return new Date(now.getTime() - SHOP_OFFSET);
}

function dateOnly(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new AppError('Formato de fecha inválido (YYYY-MM-DD)', 400);
  const parsed = new Date(value + 'T00:00:00Z');
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new AppError('Fecha inválida', 400);
  }
  return parsed.getTime() + SHOP_OFFSET;
}

export function getCustomDateRange(from: string, to: string) {
  const start = dateOnly(from);
  const end = dateOnly(to) + DAY;
  if (end <= start) throw new AppError('La fecha inicial no puede superar la fecha final', 400);
  return { start: new Date(start), end: new Date(end) };
}

export function getRangeStartDate(range: DateRange) {
  const now = shopClock();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const today = Date.UTC(year, month, now.getUTCDate()) + SHOP_OFFSET;
  if (range === 'yesterday') return { start: new Date(today - DAY), end: new Date(today) };
  if (range === 'week') {
    const monday = today - ((now.getUTCDay() + 6) % 7) * DAY;
    return { start: new Date(monday), end: new Date(monday + DAY * 7) };
  }
  if (range === 'month') return {
    start: new Date(Date.UTC(year, month, 1) + SHOP_OFFSET),
    end: new Date(Date.UTC(year, month + 1, 1) + SHOP_OFFSET),
  };
  return { start: new Date(today), end: new Date(today + DAY) };
}

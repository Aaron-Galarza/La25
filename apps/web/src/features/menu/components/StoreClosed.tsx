'use client';

import { useEffect, useState } from 'react';
import { Clock, CheckCircle, XCircle } from 'lucide-react';
import { menuService } from '@/services/menu.service';
import type { StoreConfig } from '@/types';

export function StoreStatus({ config }: { config: StoreConfig | null }) {
  const [status, setStatus] = useState(config);
  useEffect(() => {
    let active = true;
    const timer = setInterval(() => {
      menuService.getStoreStatus().then((next) => { if (active) setStatus(next); }).catch(() => {});
    }, 30_000);
    return () => { active = false; clearInterval(timer); };
  }, []);

  if (!status || (!status.isEmergencyClosed && !status.dailySchedule?.length)) return null;

  const active = status.activeRange;
  const ranges = status.todayRanges ?? [];
  const today = ranges.map(({ open, close }) => open + ' a ' + close + (close < open ? ' del día siguiente' : '')).join(' / ');
  const message = active
    ? 'Abierto hasta las ' + active.close + (active.close < active.open && !status.startedPreviousDay ? ' del día siguiente' : '')
    : status.emergencyMessage || 'Local cerrado' + (today ? ' · Hoy ' + today : '');

  return (
    <div role="status" className={'mx-auto max-w-[420px] rounded-full border px-6 py-2.5 text-center text-sm font-semibold shadow-sm ' + (active ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-700')}>
      <span className="flex items-center justify-center gap-2">
        {active ? <CheckCircle size={16} className="shrink-0 text-green-600" /> : <XCircle size={16} className="shrink-0 text-red-600" />}
        <span>{active && <Clock size={14} className="mr-1 inline text-green-600" />}{message}</span>
      </span>
    </div>
  );
}

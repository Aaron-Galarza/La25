'use client';

import { useEffect, useState } from 'react';
import { errorMessage } from '@/services/api';

export function useRemoteData<T>(request: (() => Promise<T>) | null) {
  const [result, setResult] = useState<{ request: () => Promise<T>; data?: T; error?: string }>();

  useEffect(() => {
    if (!request) return;
    let active = true;
    request().then(
      (data) => { if (active) setResult({ request, data }); },
      (error: unknown) => { if (active) setResult({ request, error: errorMessage(error, 'No se pudieron cargar los datos') }); },
    );
    return () => { active = false; };
  }, [request]);

  const current = result?.request === request ? result : undefined;
  return { data: current?.data, error: current?.error, loading: Boolean(request && !current) };
}

'use client';

import { useCallback } from 'react';
import { fetchAnalyticsStats, type AdminRange } from '@/services/admin.service';
import { useRemoteData } from '@/hooks/useRemoteData';
import { formatCurrency } from '@/utils/format';
import { DollarSign, Package, TrendingUp, Star, Banknote, Building2 } from 'lucide-react';

interface SalesMetricsProps {
  range: AdminRange;
  customFrom?: string;
  customTo?: string;
}

export function SalesMetrics({ range, customFrom, customTo }: SalesMetricsProps) {
  const load = useCallback(() => fetchAnalyticsStats(range, customFrom, customTo), [range, customFrom, customTo]);
  const ready = range !== 'custom' || Boolean(customFrom && customTo);
  const { data: metrics, loading, error } = useRemoteData(ready ? load : null);
  if (!ready) return <p className="text-sm text-neutral-700">Elegí las dos fechas.</p>;
  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (loading || !metrics) return <p className="text-center py-4 text-[#757575] text-sm">Cargando...</p>;
  const topProduct = metrics.topProduct ? metrics.topProduct.title + ' (×' + metrics.topProduct.qty + ')' : '–';

  const cards = [
    { label: 'Ventas Totales', value: formatCurrency(metrics.totalSales), Icon: DollarSign },
    { label: 'Pedidos Entregados', value: metrics.completedOrders, Icon: Package },
    { label: 'Ticket Promedio', value: formatCurrency(metrics.avgTicket ?? 0), Icon: TrendingUp },
    { label: 'Producto mas vendido', value: topProduct, Icon: Star },
    { label: 'Efectivo', value: formatCurrency(metrics.totalCash), Icon: Banknote },
    { label: 'Transferencia', value: formatCurrency(metrics.totalTransfer), Icon: Building2 },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
      {cards.map(({ label, value, Icon }) => (
        <div key={label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5 hover:shadow-md transition">
          <div className="flex items-center gap-2 mb-2">
            <Icon size={18} className="text-brand-ink" />
            <p className="text-xs sm:text-sm font-medium text-[#757575]">{label}</p>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-[#212121] truncate">{value}</p>
        </div>
      ))}
    </div>
  );
}

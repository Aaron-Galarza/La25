'use client';

import { useCallback, useState, useMemo } from 'react';
import { fetchAnalyticsOrders, type AdminRange } from '@/services/admin.service';
import { useRemoteData } from '@/hooks/useRemoteData';
import { aggregateSales } from '@/utils/sales';
import { errorMessage } from '@/services/api';
import { formatCurrency, formatDate, formatTime } from '@/utils/format';
import { CreditCard, Calendar, Download, Package } from 'lucide-react';
import type { Order } from '@/types';

const EMPTY_ORDERS: Order[] = [];
const PAGE_SIZE = 10;
const RANGES = ['today', 'yesterday', 'week', 'month', 'custom', 'all'] as const;
const RANGE_LABELS: Record<string, string> = { today: 'Hoy', yesterday: 'Ayer', week: 'Semana', month: 'Mes', custom: 'Personalizado', all: 'Todas' };

type GroupedRow = {
  type: 'product' | 'addon';
  title: string;
  qty: number;
  revenue: number;
  discount: number;
};

export function OrdersTable() {
  const [range, setRange] = useState<AdminRange>('today');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [viewGrouped, setViewGrouped] = useState(false);
  const [exportError, setExportError] = useState('');
  const load = useCallback(() => fetchAnalyticsOrders(range, paymentFilter, customFrom, customTo), [range, paymentFilter, customFrom, customTo]);
  const ready = range !== 'custom' || Boolean(customFrom && customTo);
  const { data, loading, error } = useRemoteData(ready ? load : null);
  const orders = data?.orders ?? EMPTY_ORDERS;
  const total = data?.total ?? 0;

  const grouped = useMemo<GroupedRow[]>(() => !viewGrouped ? [] : aggregateSales(orders).flatMap((p) => [
    { type: 'product' as const, title: p.name, qty: p.quantity, revenue: p.revenue, discount: p.discount },
    ...p.addons.map((a) => ({ type: 'addon' as const, title: a.name, qty: a.quantity, revenue: a.revenue, discount: a.discount })),
  ]), [orders, viewGrouped]);

  const anyDiscount = grouped.some((g) => g.discount > 0);

  const handleExport = async () => {
    setExportError('');
    try {
      const { exportVentas } = await import('@/utils/exportVentas');
      await exportVentas(orders);
    } catch (error) { setExportError(errorMessage(error, 'No se pudo exportar el archivo')); }
  };

  const displayed = showAll ? orders : orders.slice(0, PAGE_SIZE);


  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-base sm:text-lg font-bold font-[var(--font-montserrat)] text-[#212121] flex items-center gap-2"><CreditCard size={18} /> Pedidos Entregados</h2>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={viewGrouped} onChange={(e) => setViewGrouped(e.target.checked)} className="w-4 h-4 accent-brand" />
            <span className="text-xs font-medium text-[#757575] flex items-center gap-1"><Package size={14} /> Agrupado</span>
          </label>
          {orders.length > 0 && (
            <button onClick={handleExport} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-green-600 text-white hover:bg-green-700"><Download size={14} /> Exportar</button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {RANGES.map((r) => (
          <button key={r} onClick={() => { setRange(r); setShowAll(false); }} className={`px-3 py-1 rounded-lg text-xs font-medium transition ${range === r ? 'bg-brand text-black' : 'bg-gray-100 text-[#757575] hover:bg-gray-200'}`}>{RANGE_LABELS[r]}</button>
        ))}
        <select value={paymentFilter} disabled={viewGrouped} onChange={(e) => { setPaymentFilter(e.target.value); setShowAll(false); }} className="px-3 py-1 rounded-lg text-xs font-medium border border-gray-200 bg-white text-[#757575] focus:outline-none focus:border-brand disabled:opacity-50 disabled:cursor-not-allowed">
          <option value="">Todos los pagos</option><option value="cash">Efectivo</option><option value="transfer">Transferencia</option>
        </select>
        {viewGrouped && <span className="self-center text-xs text-[#757575]">Vista agrupada (todos los pagos)</span>}
      </div>

      {range === 'custom' && (
        <div className="flex flex-wrap gap-2 mb-4 items-center">
          <Calendar size={14} className="text-[#757575]" /><input type="date" value={customFrom} onChange={(e) => { setCustomFrom(e.target.value); setShowAll(false); }} className="px-2 py-1 border rounded text-xs" /><span className="text-xs text-[#757575]">a</span><input type="date" value={customTo} onChange={(e) => { setCustomTo(e.target.value); setShowAll(false); }} className="px-2 py-1 border rounded text-xs" />
        </div>
      )}

      {exportError && <p role="alert" className="mb-2 text-sm text-red-700">{exportError}</p>}

      {!ready ? <p className="text-sm">Elegí las dos fechas.</p>

      : error ? <p className="text-sm text-red-700">{error}</p>

      : loading ? <p className="text-sm">Cargando...</p>

      : viewGrouped ? (
        grouped.length === 0 ? <p className="text-[#757575] text-sm">Sin datos</p> : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-[#757575] text-xs uppercase tracking-wider">
                <th className="py-2 font-medium">Producto</th>
                <th className="py-2 text-right font-medium">Cantidad</th>
                {anyDiscount && <th className="py-2 text-right font-medium">Desc.</th>}
                <th className="py-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {grouped.map((g, i) => (
                <tr key={i} className={`border-b ${g.type === 'product' ? 'border-gray-50 bg-white' : 'border-gray-50/50 bg-gray-50/30'}`}>
                  <td className={`py-2 ${g.type === 'product' ? 'font-semibold text-[#212121]' : 'text-[#757575] pl-4 text-xs'}`}>
                    {g.type === 'addon' ? `+ ${g.title}` : g.title}
                  </td>
                  <td className={`py-2 text-right ${g.type === 'product' ? 'font-semibold text-[#212121]' : 'text-[#757575] text-xs'}`}>
                    {g.qty}
                  </td>
                  {anyDiscount && (
                    <td className={`py-2 text-right ${g.type === 'product' ? 'text-[10px] text-green-600 font-medium' : 'text-[10px] text-green-600/70'}`}>
                      {g.discount > 0 ? `-${formatCurrency(g.discount)}` : '-'}
                    </td>
                  )}
                  <td className={`py-2 text-right ${g.type === 'product' ? 'font-bold text-brand-ink' : 'text-xs text-[#212121]'}`}>
                    {formatCurrency(g.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-gray-200">
                <td className="py-3 font-bold text-sm text-[#212121]">Total</td>
                <td className="py-3 text-right font-bold text-[#212121]">
                  {grouped.reduce((s, g) => s + (g.type === 'product' ? g.qty : 0), 0)}
                </td>
                {anyDiscount && (
                  <td className="py-3 text-right font-bold text-xs text-green-600">
                    -{formatCurrency(grouped.reduce((s, g) => s + g.discount, 0))}
                  </td>
                )}
                <td className="py-3 text-right font-bold text-base text-brand-ink">
                  {formatCurrency(grouped.reduce((s, g) => s + g.revenue, 0))}
                </td>
              </tr>
            </tfoot>
          </table>
        )
      ) : orders.length === 0 ? <p className="text-[#757575] text-sm">Sin pedidos entregados</p> : (
        <>
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-[#757575] text-xs uppercase tracking-wider"><th className="py-2 font-medium">Fecha/Hora</th><th className="py-2 font-medium">Pedido</th><th className="py-2 font-medium">Pago</th><th className="py-2 text-right font-medium">Total</th></tr></thead>
            <tbody>
              {displayed.map((o) => (
                <tr key={o._id} className="border-b border-gray-50">
                  <td className="py-2 text-xs whitespace-nowrap text-[#757575]">{formatDate(o.createdAt) + ' ' + formatTime(o.createdAt)}</td>
                  <td className="py-2">
                    {o.items.map((item, i) => (
                      <div key={i}>
                        <span className="font-medium text-[#212121]">{item.quantity}x {item.title}</span>
                        {item.additionals?.map((a, j) => (
                          <span key={j} className="text-xs text-[#757575] ml-2">+{a.name}{a.quantity > 1 ? ` x${a.quantity}` : ''}</span>
                        ))}
                      </div>
                    ))}
                  </td>
                  <td className="py-2">
                    <span className="text-xs font-medium text-[#757575]">{o.paymentMethod === 'cash' ? 'Efectivo' : 'Transferencia'}</span>
                    {o.discountPercent > 0 && (
                      <span className="text-[10px] text-green-600 font-medium ml-1">-{o.discountPercent}%</span>
                    )}
                  </td>
                  <td className="py-2 text-right font-semibold text-[#212121]">{formatCurrency(o.netTotal ?? (o.total - o.deliveryCost))}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr className="border-t-2 border-gray-200"><td colSpan={3} className="py-3 text-right font-bold text-sm text-[#212121]">Total</td><td className="py-3 text-right font-bold text-base text-[#212121]">{formatCurrency(total)}</td></tr></tfoot>
          </table>
          {orders.length > PAGE_SIZE && !showAll && (
            <button onClick={() => setShowAll(true)} className="mt-3 w-full py-2 text-sm font-medium text-brand-ink hover:text-brand-ink">{`Ver mas (${orders.length - PAGE_SIZE} restantes)`}</button>
          )}
        </>
      )}
    </div>
  );
}

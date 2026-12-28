import type { Row } from 'write-excel-file/browser';
import type { Order } from '@/types';
import { formatDate, formatTime } from '@/utils/format';
import { aggregateSales } from './sales';

export async function exportVentas(orders: Order[]) {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const details: Row[] = [['Fecha', 'Hora', 'Cliente', 'Producto', 'Adicionales', 'Cantidad', 'Pago', 'Cupon', 'Total']];

  for (const order of orders) {
    for (const item of order.items) {
      const detailsText = [
        ...(item.ingredientes ?? []).map((option) => option.grupoNombre + ': ' + option.ingredienteNombre),
        ...(item.additionals ?? []).map((addon) => addon.name + (addon.quantity > 1 ? ' ×' + addon.quantity : '')),
      ].join(', ');
      details.push([
        formatDate(order.createdAt), formatTime(order.createdAt), order.customer.name, item.title,
        detailsText || '-', item.quantity, order.paymentMethod === 'cash' ? 'Efectivo' : 'Transferencia',
        order.discountPercent > 0 ? '-' + order.discountPercent + '%' : '-',
        order.netTotal ?? order.total - (order.deliveryCost ?? 0),
      ]);
    }
  }

  const totals: Row[] = [['Producto', 'Cantidad', 'Descuento', 'Total']];

  for (const product of aggregateSales(orders)) {
    totals.push([product.name, product.quantity, -product.discount, product.revenue]);
    for (const addon of product.addons) totals.push(['  + ' + addon.name, addon.quantity, -addon.discount, addon.revenue]);
  }

  await writeXlsxFile([
    { sheet: 'Pedidos', data: details, columns: [12, 8, 20, 25, 24, 10, 15, 10, 12].map((width) => ({ width })) },
    { sheet: 'Agrupado', data: totals, columns: [30, 12, 14, 14].map((width) => ({ width })) },
  ]).toFile('ventas_' + new Date().toISOString().slice(0, 10) + '.xlsx');
}

import type { Order } from '@/types';
import { formatCurrency, formatDate, formatTime } from './format';

const escapeText = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function printComanda(order: Order) {
  const date = formatDate(order.createdAt);
  const time = formatTime(order.createdAt);
  const shippingCost = order.deliveryCost ?? 0;
  const discount = order.subtotal * order.discountPercent / 100;

  const type = order.deliveryType === 'delivery' ? 'Envio' : 'Retiro';
  const payment = order.paymentMethod === 'cash' ? 'Efectivo' : 'Transferencia';

  const products = order.items.map((item) => {
    const adds = item.additionals?.map((a) => `<li style="margin:0;font-size:.9em">&#8627; ${escapeText(a.name)}</li>`).join('') || '';
    const options = (item.ingredientes || []).map(({ grupoNombre, ingredienteNombre, cantidad }) =>
      '<li style="margin:0;font-size:.9em">' + escapeText(grupoNombre) + ': ' + escapeText(ingredienteNombre) + ' ×' + cantidad + '</li>'
    ).join('');
    const detail = options + adds;
    return `<p style="margin:0;font-weight:bold"><strong>- ${escapeText(item.title)} x${item.quantity}</strong></p>${detail ? `<ul style="list-style:none;padding-left:15px;margin:5px 0">${detail}</ul>` : ''}`;
  }).join('');

  const address = order.deliveryType === 'delivery' && order.delivery?.address
    ? `<p style="margin:5px 0"><strong>Direccion:</strong> ${escapeText(order.delivery.address)}</p>` : '';

  const discountHtml = discount ? `<p style="font-size:1.1em;font-weight:bold">Descuento: <strong>-${formatCurrency(discount)}</strong></p>` : '';
  const envioHtml = shippingCost ? `<p style="font-size:1.1em;font-weight:bold">Envío: <strong>${formatCurrency(shippingCost)}</strong></p>` : '';

  const html = `<!DOCTYPE html><html><head><title>Comanda</title><style>
    body{font-family:'Courier New',monospace;font-size:14px;line-height:1.2;margin:0;padding:10px}
    .ticket{width:300px;margin:0 auto;padding:10px;box-sizing:border-box;border:1px solid #000}
    h3{text-align:center;margin:5px 0;font-size:1.5em}
    .sep{border-top:1px dashed #000;margin:10px 0}
    .details p{margin:5px 0;font-size:1.1em;font-weight:bold}
    </style></head><body><div class="ticket">
    <div style="text-align:center"><h3>LA25</h3></div>
    <div class="sep"></div>
    <div class="details">
      <p><strong>Fecha:</strong> ${date} | <strong>Hora:</strong> ${time}</p>
      <p><strong>Tipo:</strong> ${type}</p>
      <p><strong>Cliente:</strong> ${escapeText(order.customer.name)}</p>
      <p><strong>Telefono:</strong> ${escapeText(order.customer.phone)}</p>
      ${address}
    </div>
    <div class="sep"></div>
    <div>${products}</div>
    <div class="sep"></div>
    <div style="text-align:right">
      <p style="font-size:1.1em;font-weight:bold"><strong>Pago:</strong> ${payment}</p>
      <p style="font-size:1.1em;font-weight:bold">Subtotal: <strong>${formatCurrency(order.subtotal)}</strong></p>
      ${discountHtml}
      ${envioHtml}
      <p style="font-size:1.2em"><strong>TOTAL: ${formatCurrency(order.total)}</strong></p>
    </div>
  </div></body></html>`;

  const w = window.open('', '_blank', 'width=350,height=600');
  if (w) {
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 500);
  }
}

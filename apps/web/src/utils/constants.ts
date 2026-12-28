export const BUSINESS_ADDRESS = 'Fortín Aguilar 762, H3504 Delegación Municipal Resistencia, Chaco, Argentina';
export const BUSINESS_PHONE = '+54 9 362 526-2167';
export const BUSINESS_PHONE_LINK = `tel:${BUSINESS_PHONE.replace(/[^+\d]/g, '')}`;
export const BUSINESS_MAP_EMBED = 'https://maps.google.com/maps?output=embed&q=' + encodeURIComponent(BUSINESS_ADDRESS);
export const BUSINESS_MAP_LINK = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(BUSINESS_ADDRESS)}`;

// ── Días de la semana ───────────────────────────────────────────────────────
export const CDAYS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const;

export const DS: Record<string, string> = {
  monday: 'Lunes',
  tuesday: 'Martes',
  wednesday: 'Miércoles',
  thursday: 'Jueves',
  friday: 'Viernes',
  saturday: 'Sábado',
  sunday: 'Domingo',
};

// ── Estados de órdenes ──────────────────────────────────────────────────────
export const ORDER_STATUSES = [
  'pending',
  'preparing',
  'ready',
  'delivered',
  'cancelled',
] as const;

export const ORDER_STATUS_LABELS: Record<(typeof ORDER_STATUSES)[number], string> = {
  pending: 'Pendiente',
  'preparing': 'En preparación',
  ready: 'Listo',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};

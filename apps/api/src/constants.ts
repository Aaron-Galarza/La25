// ============================================================
// CONSTANTES GLOBALES DEL BACKEND
// Única fuente de verdad para constantes compartidas entre
// varios archivos. Importar SIEMPRE desde aquí, nunca duplicar
// valores inline. Mantener este archivo ordenado y comentado.
// ============================================================

// --- Estados y métodos de pago de órdenes ---
export const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ['cash', 'transfer', 'mercadopago'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const DELIVERY_TYPES = ['pickup', 'delivery'] as const;
export type DeliveryType = (typeof DELIVERY_TYPES)[number];

// --- Rangos de fechas (stats / analytics) ---
export const DATE_RANGES = ['today', 'yesterday', 'week', 'month'] as const;
export type DateRange = (typeof DATE_RANGES)[number];

// --- Días de la semana (validación de cupones) ---
export const WEEK_DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;

// --- Horarios de la tienda (config) ---
export const WEEKDAY_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'] as const;
export type WeekdayName = (typeof WEEKDAY_NAMES)[number];

// --- Defaults de entorno ---
export const DEFAULT_PORT = 4000;
export const DEFAULT_CLIENT_URL = 'http://localhost:3000';

export const ALLOWED_ORIGINS = (() => {
  const envOrigins = (process.env.CLIENT_URL || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  return [
    DEFAULT_CLIENT_URL,
    ...envOrigins,
  ];
})();

// Galería de La25
export const GALLERY_FOLDER = process.env.CLOUDINARY_FOLDER?.trim() || 'La25';
export const GALLERY_MAX_UPLOAD_MB = Number(process.env.GALLERY_MAX_SIZE_MB || 5);
export const GALLERY_MIN_DIMENSION = Number(process.env.GALLERY_MIN_DIMENSION || 600);
export const GALLERY_MAX_DIMENSION = Number(process.env.GALLERY_MAX_DIMENSION || 4000);
export const GALLERY_DELIVERY_FORMAT = 'webp';
export const GALLERY_PRODUCT_MAX_WIDTH = 1600;
export const GALLERY_BANNER_MAX_WIDTH = 1920;
export const GALLERY_PRODUCT_ASPECT_RATIO = { width: 6, height: 5 } as const;
export const GALLERY_PAD_BACKGROUND = 'white';
export const GALLERY_PAGE_SIZE = 12;
export const GALLERY_MAX_PAGE_SIZE = 48;

export const OPTION_GROUP_TYPES = ['unico', 'multiple'] as const;
export type OptionGroupType = (typeof OPTION_GROUP_TYPES)[number];
export const PRODUCT_TYPES = ['simple', 'configurable'] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

export const HALF_PIZZA_PRICING = ['mas-cara', 'promedio'] as const;
export type HalfPizzaPricing = (typeof HALF_PIZZA_PRICING)[number];
export const HALF_PIZZA_STEPS = ['mitad-1', 'mitad-2'] as const;

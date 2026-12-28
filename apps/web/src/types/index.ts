export type ProductType = 'simple' | 'configurable';
export type HalfPizzaPricing = 'mas-cara' | 'promedio';
export interface PizzaMitades {
  sabores: string[];
  regla?: HalfPizzaPricing;
}

export interface OpcionConfigurable {
  ingredienteId: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  permiteCantidad: boolean;
  cantidadMaxima: number;
  orden: number;
}

export interface GrupoConfigurable {
  grupoId: string;
  nombre: string;
  descripcion?: string;
  tipo: 'unico' | 'multiple';
  obligatorio: boolean;
  minimo: number;
  maximo: number;
  orden: number;
  ingredientes: OpcionConfigurable[];
}

export interface ConfiguracionProducto {
  productoId: string;
  tipoProducto: string;
  grupos: GrupoConfigurable[];
  reglaMitades?: HalfPizzaPricing;
}

export interface Product {
  _id: string;
  name: string;
  title?: string;
  description: string;
  price: number;
  promotionalLabel?: string;
  featured?: boolean;
  imageUrl?: string;
  image?: string;
  category: string | { _id: string; name: string; order?: number };
  isActive: boolean;
  active?: boolean;
  tags?: string[];
  controlStock?: boolean;
  stock?: number;
  tipoProducto?: ProductType;
  pizzaMitades?: PizzaMitades;
  gruposOpciones?: { grupo: string | { _id: string }; orden: number; obligatorio?: boolean | null; minimo?: number | null; maximo?: number | null; ingredientes?: string[] }[];
  configuracion?: ConfiguracionProducto;
}

export interface Category {
  active?: boolean;
  _id?: string;
  name: string;
  isActive?: boolean;
  icon?: string;
  order?: number;
}

export interface IAddOn {
  active?: boolean;
  _id: string;
  title?: string;
  categories?: string[];
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  category: string;
  isActive: boolean;
  associatedProductCategories: string[];
}

export type Addon = IAddOn;

export interface SelectedAddOn {
  _id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface OpcionElegida {
  grupoId: string;
  grupoNombre: string;
  ingredienteId: string;
  ingredienteNombre: string;
  precio: number;
  cantidad: number;
}

export interface OpcionElegidaInput {
  grupoId: string;
  ingredienteId: string;
  cantidad?: number;
}

export interface CartItem extends Product {
  ingredientes?: OpcionElegida[];
  quantity: number;
  addOns: SelectedAddOn[];
  cartItemId: string;
}

export interface Coupon {
  _id?: string;
  code: string;
  discountPercent: number;
  validDays?: string[];
  validPaymentMethods?: string[];
  active: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Banner {
  _id: string;
  title: string;
  description?: string;
  subtitle?: string;
  image: string;
  imageUrl?: string;
  ctaText?: string;
  imageFit?: 'cover' | 'contain';
  ctaLink?: string;
  order: number;
  active: boolean;
  isActive?: boolean;
}

export interface OrderAddon {
  name: string;
  title?: string;
  addonId?: string;
  price: number;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  additionals?: OrderAddon[];
  ingredientes?: OpcionElegida[];
}

export interface Order {
  _id?: string;
  customer: { name: string; phone: string };
  items: OrderItem[];
  deliveryType: 'pickup' | 'delivery';
  paymentMethod: 'cash' | 'transfer' | 'mercadopago';
  couponCode?: string | null;
  discountPercent: number;
  subtotal: number;
  deliveryCost: number;
  total: number;
  netTotal?: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  delivery?: { address: string; coordinates: { lat: number; lng: number }; distanceKm: number };
  createdAt?: Date;
  updatedAt?: Date;
}

export interface GalleryImage {
  id: string;
  name: string;
  url: string;
  format?: string;
  width?: number;
  height?: number;
  bytes?: number;
  createdAt?: string;
}

export interface StoreConfig {
  _id?: string;
  isOpen: boolean;
  message?: string;
  schedule?: string;
  deliveryAvailable: boolean;
  isEmergencyClosed?: boolean;
  emergencyMessage?: string;
  banner?: string;
  dailySchedule?: DaySchedule[];
  pricePerKm?: number;
  todayRanges?: DayRange[];
  activeRange?: DayRange | null;
  startedPreviousDay?: boolean;
}

export interface DayRange {
  open: string;
  close: string;
}

export interface DaySchedule {
  day: string;
  ranges: DayRange[];
  isStoreOpen: boolean;
}

export interface Ingredient {
  _id: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  disponible: boolean;
  activo: boolean;
  orden: number;
}

export interface OptionGroup {
  _id: string;
  nombre: string;
  descripcion?: string;
  tipo: 'unico' | 'multiple';
  obligatorio: boolean;
  minimo: number;
  maximo: number;
  activo: boolean;
  ingredientes: {
    ingrediente: Ingredient | string | null;
    activo?: boolean;
    permiteCantidad: boolean;
    cantidadMaxima: number;
    precioEspecial?: number | null;
  }[];
}

export interface AnalyticsSummary {
  completedOrders: number;
  totalSales: number;
  totalCash: number;
  totalTransfer: number;
  avgTicket: number;
  topProduct: { title: string; qty: number } | null;
}

export interface GalleryPage {
  images: GalleryImage[];
  nextCursor: string | null;
}

export type PaymentMethod = Order['paymentMethod'];

export interface CreateOrderInput {
  customer: Order['customer'];
  items: {
    productId: string;
    quantity: number;
    ingredientes?: OpcionElegidaInput[];
    additionals: { addonId: string; quantity: number }[];
  }[];
  deliveryType: Order['deliveryType'];
  paymentMethod: PaymentMethod;
  couponCode?: string | null;
  deliveryAddress?: string | null;
  deliveryCost?: number;
}

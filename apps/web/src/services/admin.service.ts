import type { AxiosResponse } from 'axios';
import type {
  Addon, AnalyticsSummary, Banner, Category, Coupon, DaySchedule, GalleryImage, GalleryPage, Ingredient,
  OptionGroup, Order, Product, StoreConfig,
} from '@/types';
import api, { ApiResult } from './api';

export type AdminRange = 'today' | 'yesterday' | 'week' | 'month' | 'custom' | 'all';

function unwrap<T>(request: Promise<AxiosResponse<ApiResult<T>>>): Promise<T> {
  return request.then(({ data }) => data.data);
}

function resource<T>(prefix: string, listing = '/all') {
  let pending: Promise<T[]> | undefined;
  const entry = (id: string) => prefix + '/' + encodeURIComponent(id);

  return {
    list() {
      pending ??= unwrap(api.get<ApiResult<T[]>>(prefix + listing)).finally(() => { pending = undefined; });
      return pending;
    },
    create: (payload: object) => unwrap(api.post<ApiResult<T>>(prefix, payload)),
    update: (id: string, payload: object) => unwrap(api.put<ApiResult<T>>(entry(id), payload)),
    toggle: (id: string) => unwrap(api.patch<ApiResult<T>>(entry(id) + '/toggle')),
    remove: (id: string) => unwrap(api.delete<ApiResult<{ id: string }>>(entry(id))),
  };
}

export const { list: fetchAdminProducts, create: createProduct, update: updateProduct, toggle: toggleProductActive, remove: deleteProduct } = resource<Product>('/products/admin');
export const { list: fetchAdminCategories, create: createCategory, update: updateCategory, toggle: toggleCategoryActive, remove: deleteCategory } = resource<Category>('/categories/admin');
export const { list: fetchAdminAddons, create: createAddon, update: updateAddon, toggle: toggleAddonActive, remove: deleteAddon } = resource<Addon>('/additionals/admin');
export const { list: fetchAdminOptions, create: createOption, update: updateOption, toggle: toggleOptionActive, remove: deleteOption } = resource<Ingredient>('/options/admin');
export const { list: fetchAdminOptionGroups, create: createOptionGroup, update: updateOptionGroup, toggle: toggleOptionGroupActive, remove: deleteOptionGroup } = resource<OptionGroup>('/option-groups/admin');
export const { list: fetchAdminBanners, create: createBanner, update: updateBanner, toggle: toggleBannerActive, remove: deleteBanner } = resource<Banner>('/banners/admin');
export const { list: fetchAdminCoupons, create: createCoupon, toggle: toggleCouponActive, remove: deleteCoupon } = resource<Coupon>('/coupons/admin', '');

function dateParams(range?: AdminRange, from?: string, to?: string) {
  if (range === 'custom') return { from, to };
  return range && range !== 'all' ? { range } : {};
}

const orderPath = (id: string) => '/orders/admin/' + encodeURIComponent(id);
interface OrderList { orders: Order[]; total: number }

export const fetchAdminOrders = (status?: string, range?: AdminRange, from?: string, to?: string) =>
  unwrap(api.get<ApiResult<OrderList>>('/orders/admin', { params: { status, ...dateParams(range, from, to) } })).then(({ orders }) => orders);

export const fetchAnalyticsOrders = (range: AdminRange, paymentMethod?: string, from?: string, to?: string) =>
  unwrap(api.get<ApiResult<OrderList>>('/orders/admin', { params: { status: 'delivered', paymentMethod: paymentMethod || undefined, ...dateParams(range, from, to) } }));

export const updateOrderStatus = (id: string, status: string) =>
  unwrap(api.patch<ApiResult<Order>>(orderPath(id) + '/status', { status }));

export const updateOrderDeliveryCost = (id: string, deliveryCost: number) =>
  unwrap(api.put<ApiResult<Order>>(orderPath(id) + '/delivery-cost', { deliveryCost }));

export const deleteOrder = (id: string) => unwrap(api.delete<ApiResult<{ id: string }>>(orderPath(id)));

export const fetchAnalyticsStats = (range: AdminRange = 'today', from?: string, to?: string) =>
  unwrap(api.get<ApiResult<AnalyticsSummary>>('/analytics/admin', { params: dateParams(range, from, to) }));

export const fetchConfigStatus = () => unwrap(api.get<ApiResult<StoreConfig>>('/config/status'));
export const toggleEmergency = () => unwrap(api.patch<ApiResult<StoreConfig>>('/config/emergency'));
export const saveSchedule = (dailySchedule: DaySchedule[]) =>
  unwrap(api.put<ApiResult<StoreConfig>>('/config/schedule', { dailySchedule }));

export const fetchGalleryImages = (params: { limit?: number; cursor?: string; purpose?: 'product' | 'banner' } = {}) =>
  unwrap(api.get<ApiResult<GalleryPage>>('/gallery', { params }));

export const uploadGalleryImage = (form: FormData) => unwrap(api.post<ApiResult<GalleryImage>>('/gallery', form));
export const renameGalleryImage = (id: string, name: string) =>
  unwrap(api.patch<ApiResult<GalleryImage>>('/gallery/' + encodeURIComponent(id), { name }));
export const deleteGalleryImage = (id: string) =>
  unwrap(api.delete<ApiResult<{ id: string }>>('/gallery/' + encodeURIComponent(id)));

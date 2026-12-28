import type { CartItem, CreateOrderInput, Order } from '@/types';
import api, { ApiResult, errorMessage } from './api';

export function orderItems(items: CartItem[]): CreateOrderInput['items'] {
  return items.map(({ _id, quantity, ingredientes, addOns }) => ({
    productId: _id,
    quantity,
    ingredientes: ingredientes?.map(({ grupoId, ingredienteId, cantidad }) => ({ grupoId, ingredienteId, cantidad })),
    additionals: addOns.map(({ _id, quantity }) => ({ addonId: _id, quantity })),
  }));
}

const receiptKey = (orderId: string) => 'la25-receipt:' + orderId;

export const ordersService = {
  async createOrder(payload: CreateOrderInput) {
    try {
      const { data } = await api.post<ApiResult<Order & { _id: string; receipt: string }>>('/orders', payload);
      const { receipt, ...order } = data.data;
      if (typeof window !== 'undefined' && receipt) {
        try { window.sessionStorage.setItem(receiptKey(order._id), receipt); } catch { /* session storage can be unavailable */ }
      }
      return order;
    } catch (error) {
      throw new Error(errorMessage(error, 'Error al crear la orden'));
    }
  },

  async getOrder(orderId: string) {
    let receipt: string | null = null;
    try { receipt = window.sessionStorage.getItem(receiptKey(orderId)); } catch { /* session storage can be unavailable */ }
    if (!receipt) throw new Error('No pudimos cargar tu pedido');
    const { data } = await api.get<ApiResult<Order>>('/orders/' + encodeURIComponent(orderId), {
      headers: { 'X-Order-Receipt': receipt },
    });
    return data.data;
  },
};

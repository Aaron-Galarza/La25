import { isObjectIdOrHexString, type QueryFilter } from 'mongoose';
import { Order, type IOrder } from './orders.model';
import { CouponsService } from '../coupons/coupons.service';
import { ConfigService } from '../config/config.service';
import { priceOrderItems } from './order-items';
import { releaseStock, reserveStock } from './order-stock';
import type { CreateOrderInput } from './orders.schema';
import { AppError } from '../../utils/appError';
import { ORDER_STATUSES, type OrderStatus } from '../../constants';

const money = (amount: number) => Math.round(amount * 100) / 100;

export const OrdersService = {
  async createOrder(data: CreateOrderInput, shipping = 0): Promise<IOrder> {
    if (!ConfigService.isOpenNow(await ConfigService.getStatus())) {
      throw new AppError('El local está cerrado en este momento', 400);
    }
    const { items, subtotal } = await priceOrderItems(data.items);
    const coupon = data.couponCode ? await CouponsService.validateCoupon(data.couponCode, data.paymentMethod) : undefined;
    const discountPercent = coupon?.discountPercent ?? 0;
    const deliveryCost = data.deliveryType === 'delivery' ? money(shipping) : 0;
    const reserved = await reserveStock(items);
    try {
      return await Order.create({
        customer: data.customer,
        items,
        stockReservations: reserved,
        deliveryType: data.deliveryType,
        paymentMethod: data.paymentMethod,
        couponCode: coupon?.code ?? null,
        discountPercent,
        subtotal,
        deliveryCost,
        total: money(subtotal * (1 - discountPercent / 100) + deliveryCost),
        delivery: data.deliveryType === 'delivery' ? { address: data.deliveryAddress ?? undefined } : undefined,
      });
    } catch (error) {
      await releaseStock(reserved);
      throw error;
    }
  },

  viewAll(filters: QueryFilter<IOrder> = {}) {
    return Order.find(filters).sort({ createdAt: -1 }).lean();
  },

  async viewById(id: string): Promise<IOrder | null> {
    return isObjectIdOrHexString(id) ? Order.findById(id) : null;
  },

  async updateStatus(id: string, status: OrderStatus): Promise<IOrder | null> {
    const current = await OrdersService.viewById(id);
    if (!current || current.status === status) return current;

    const reservation = current.status === 'cancelled' ? await reserveStock(current.items) : undefined;
    const filter = { _id: id, status: current.status };
    try {
      const order = await Order.findOneAndUpdate(filter, {
        status, ...(reservation ? { stockReservations: reservation } : {}),
      }, { returnDocument: 'after' });
      if (!order) throw new AppError('El pedido cambió. Actualizá el panel e intentá de nuevo.', 409);
      if (status === 'cancelled') {
        await releaseStock(current.stockReservations ?? current.items, current.stockReservations === undefined);
      }
      return order;
    } catch (error) {
      if (reservation) await releaseStock(reservation);
      throw error;
    }
  },

  async deleteById(id: string): Promise<boolean> {
    if (!isObjectIdOrHexString(id)) return false;
    const order = await Order.findByIdAndDelete(id);
    if (!order) return false;
    if (order.status !== 'cancelled') {
      await releaseStock(order.stockReservations ?? order.items, order.stockReservations === undefined);
    }
    return true;
  },

  async countByStatus(status: OrderStatus) {
    return Order.countDocuments({ status });
  },

  async updateDeliveryCost(id: string, deliveryCost: number): Promise<IOrder | null> {
    const order = await OrdersService.viewById(id);
    if (!order) return null;
    if (order.deliveryType !== 'delivery') throw new AppError('El envío solo se cobra en pedidos a domicilio', 400);
    return Order.findByIdAndUpdate(id, {
      deliveryCost,
      total: money(order.subtotal * (1 - order.discountPercent / 100) + deliveryCost),
    }, { returnDocument: 'after' });
  },
};

export async function orderStatusCounts(): Promise<Record<OrderStatus, number>> {
  const counts = await Promise.all(ORDER_STATUSES.map(async (status) => [status, await OrdersService.countByStatus(status)] as const));
  return Object.fromEntries(counts) as Record<OrderStatus, number>;
}

import { Request, Response } from 'express';
import { verifyStaffToken } from '../users/staff-session';
import { canReadReceipt, createOrderReceipt } from './order-receipt';
import type { QueryFilter } from 'mongoose';
import type { IOrder } from './orders.model';
import { OrdersService, orderStatusCounts } from './orders.service';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess, sendError } from '../../utils/response';
import { ListOrdersSchema } from './orders.schema';
import { getCustomDateRange, getRangeStartDate } from '../../utils/dateRange';

export class OrdersController {
  static createOrder = asyncHandler(async (req: Request, res: Response) => {
    const token = /^Bearer (\S+)$/i.exec(req.get('authorization') ?? '')?.[1];
    const deliveryCost = req.body.deliveryCost as number | undefined;
    if (deliveryCost !== undefined && !verifyStaffToken(token)) return sendError(res, 'El envío lo define el local', 403);
    const order = await OrdersService.createOrder(req.body, deliveryCost);

    if (globalThis.io) {
      globalThis.io.to('kitchen').emit('order-created', order);
    }

    res.set('Cache-Control', 'no-store');
    sendSuccess(res, { ...order.toObject(), receipt: createOrderReceipt(String(order._id)) }, 201, 'Orden creada exitosamente');
  });

  static getOrder = asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    res.set('Cache-Control', 'no-store');
    if (!canReadReceipt(id, req.get('X-Order-Receipt'))) return sendError(res, 'Orden no encontrada', 404);
    const order = await OrdersService.viewById(id);
    if (!order) {
      return sendError(res, 'Orden no encontrada', 404);
    }
    sendSuccess(res, order);
  });

  static getAll = asyncHandler(async (req: Request, res: Response) => {
    const parsed = ListOrdersSchema.safeParse(req.query);
    if (!parsed.success) return sendError(res, 'Filtros de pedidos inválidos', 400);
    const { status, paymentMethod, range, from, to } = parsed.data;
    const filter: QueryFilter<IOrder> = {};
    if (status?.length) filter.status = status.length === 1 ? status[0] : { $in: status };
    if (paymentMethod) filter.paymentMethod = paymentMethod;

    if (range) {
      const { start, end } = getRangeStartDate(range);
      filter.createdAt = { $gte: start, $lt: end };
    } else if (from || to) {
      if (!from || !to) return sendError(res, 'Indicá fecha inicial y final', 400);
      const { start, end } = getCustomDateRange(from, to);
      filter.createdAt = { $gte: start, $lt: end };
    }

    const orders = await OrdersService.viewAll(filter);
    const reportOrders = orders.map((o) => ({
      ...o,
      netTotal: (o.total ?? 0) - (o.deliveryCost ?? 0),
    }));
    const total = reportOrders.reduce((s, o) => s + (o.netTotal ?? 0), 0);

    sendSuccess(res, { orders: reportOrders, total, count: orders.length }, 200);
  });

  static getById = asyncHandler(async (req: Request, res: Response) => {
    const order = await OrdersService.viewById(req.params.id as string);
    if (!order) return sendError(res, 'Orden no encontrada', 404);
    sendSuccess(res, order);
  });

  static updateStatus = asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const { status } = req.body;

    const order = await OrdersService.updateStatus(id, status);
    if (!order) return sendError(res, 'Orden no encontrada', 404);
    globalThis.io?.to('kitchen').emit('order-updated', { orderId: order._id, status: order.status });
    sendSuccess(res, order, 200, 'Estado actualizado');
  });

  static delete = asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const deleted = await OrdersService.deleteById(id);

    if (!deleted) {
      return sendError(res, 'Orden no encontrada', 404);
    }

    // Emitir evento de eliminación
    if (globalThis.io) {
      globalThis.io.to('kitchen').emit('order-deleted', {
        orderId: id,
      });
    }

    sendSuccess(res, { id }, 200, 'Orden eliminada');
  });

  static updateDeliveryCost = asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const { deliveryCost } = req.body;

    const order = await OrdersService.updateDeliveryCost(id, deliveryCost);
    if (!order) {
      return sendError(res, 'Orden no encontrada', 404);
    }
    sendSuccess(res, order, 200, 'Costo de envío actualizado');
  });

  static getStats = asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, await orderStatusCounts(), 200);
  });
}

import type { DateRange } from '../../constants';
import { getCustomDateRange, getRangeStartDate } from '../../utils/dateRange';
import { Order } from '../orders/orders.model';

interface StatsParams {
  range?: DateRange;
  from?: string;
  to?: string;
}

export const AnalyticsService = {
  async getStats({ range, from, to }: StatsParams) {
    const period = range ? getRangeStartDate(range) : from && to ? getCustomDateRange(from, to) : undefined;
    const filter = period ? { createdAt: { $gte: period.start, $lt: period.end } } : {};
    const rows = await Order.aggregate<{
      ordersCount: { count: number }[];
      closed: { count: number; sales: number; cash: number; transfer: number; discounts: number }[];
      topProduct: { title: string; qty: number }[];
    }>([
      { $match: filter },
      { $facet: {
        ordersCount: [{ $count: 'count' }],
        closed: [
          { $match: { status: 'delivered' } },
          { $set: { net: { $subtract: ['$total', { $ifNull: ['$deliveryCost', 0] }] } } },
          { $group: {
            _id: null, count: { $sum: 1 }, sales: { $sum: '$net' },
            cash: { $sum: { $cond: [{ $eq: ['$paymentMethod', 'cash'] }, '$net', 0] } },
            transfer: { $sum: { $cond: [{ $eq: ['$paymentMethod', 'transfer'] }, '$net', 0] } },
            discounts: { $sum: { $subtract: ['$subtotal', '$net'] } },
          } },
        ],
        topProduct: [
          { $match: { status: 'delivered' } },
          { $unwind: '$items' },
          { $group: { _id: '$items.title', qty: { $sum: '$items.quantity' } } },
          { $sort: { qty: -1, _id: 1 } },
          { $limit: 1 },
          { $project: { _id: 0, title: '$_id', qty: 1 } },
        ],
      } },
    ]);
    const row = rows[0];
    const closed = row?.closed[0];
    const sales = closed?.sales ?? 0;
    const delivered = closed?.count ?? 0;
    return {
      ordersCount: row?.ordersCount[0]?.count ?? 0,
      completedOrders: delivered,
      totalSales: sales,
      totalCash: closed?.cash ?? 0,
      totalTransfer: closed?.transfer ?? 0,
      avgTicket: delivered ? Math.round(sales * 100 / delivered) / 100 : 0,
      totalDiscounts: closed?.discounts ?? 0,
      topProduct: row?.topProduct[0] ?? null,
    };
  },
};

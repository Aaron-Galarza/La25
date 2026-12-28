import type { Order } from '@/types';

interface SaleLine {
  name: string;
  quantity: number;
  discount: number;
  revenue: number;
}

function addSale(map: Map<string, SaleLine>, name: string, quantity: number, gross: number, factor: number) {
  const line = map.get(name) ?? { name, quantity: 0, discount: 0, revenue: 0 };
  line.quantity += quantity;
  line.discount += gross * factor;
  line.revenue += gross * (1 - factor);
  map.set(name, line);
}

export function aggregateSales(orders: Order[]) {
  const products = new Map<string, SaleLine>();
  const addons = new Map<string, Map<string, SaleLine>>();

  for (const order of orders) {
    const factor = order.discountPercent / 100;
    for (const item of order.items) {
      addSale(products, item.title, item.quantity, item.price * item.quantity, factor);
      if (!item.additionals?.length) continue;
      const productAddons = addons.get(item.title) ?? new Map<string, SaleLine>();
      addons.set(item.title, productAddons);
      for (const addon of item.additionals) {
        addSale(productAddons, addon.name, addon.quantity, addon.price * addon.quantity, factor);
      }
    }
  }

  return [...products.values()]
    .sort((a, b) => (b.revenue + b.discount) - (a.revenue + a.discount))
    .map((product) => ({ ...product, addons: [...(addons.get(product.name)?.values() ?? [])] }));
}

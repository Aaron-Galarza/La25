import type { CartItem, HalfPizzaPricing, OpcionElegida } from '@/types';

export function ingredientTotal(ingredientes: OpcionElegida[] = []): number {
  return ingredientes.reduce((total, option) => total + option.precio * option.cantidad, 0);
}

export function halfPizzaPrice(ingredientes: OpcionElegida[], regla: HalfPizzaPricing): number | null {
  const [primera, segunda] = ingredientes;
  if (ingredientes.length !== 2 || primera.ingredienteId === segunda.ingredienteId) return null;
  return regla === 'mas-cara' ? Math.max(primera.precio, segunda.precio)
    : Math.round((primera.precio + segunda.precio) * 50) / 100;
}

export function configuredUnitPrice(item: Pick<CartItem, 'price' | 'ingredientes' | 'pizzaMitades'>): number {
  if (item.pizzaMitades?.regla) return halfPizzaPrice(item.ingredientes ?? [], item.pizzaMitades.regla) ?? item.price;
  return item.price + ingredientTotal(item.ingredientes);
}

export function cartLineTotal(item: CartItem): number {
  return configuredUnitPrice(item) * item.quantity + item.addOns.reduce((sum, addon) => sum + addon.price * addon.quantity, 0);
}

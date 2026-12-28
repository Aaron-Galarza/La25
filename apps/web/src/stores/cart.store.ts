import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, SelectedAddOn, Coupon, Product, OpcionElegida, PaymentMethod } from '@/types';
import { cartLineTotal } from '@/utils/product-pricing';

function generateCartItemId(productId: string, addOns: SelectedAddOn[], ingredientes: OpcionElegida[] = []): string {
  const extras = addOns.map((addon) => addon._id + ':' + addon.quantity).sort().join(',');
  const options = ingredientes.map((option) => option.grupoId + ':' + option.ingredienteId + ':' + option.cantidad).sort().join(',');
  return productId + (extras ? '__' + extras : '') + (options ? '__options:' + options : '');
}

interface CartState {
  items: CartItem[];
  deliveryType: 'pickup' | 'delivery' | null;
  paymentMethod: PaymentMethod | null;
  coupon: Coupon | null;
  deliveryAddress: string;
  deliveryCoordinates: { lat: number; lng: number } | null;
  deliveryCost: number;

  addToCart: (product: Product, addOns: SelectedAddOn[], ingredientes?: OpcionElegida[]) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartItemAddOns: (oldCartItemId: string, newAddOns: SelectedAddOn[]) => void;
  updateCartItemIngredientes: (id: string, ingredientes: OpcionElegida[], updatedProduct: Product) => void;
  clearCart: () => void;
  setDeliveryType: (t: 'pickup' | 'delivery') => void;
  setPaymentMethod: (m: PaymentMethod) => void;
  setCoupon: (c: Coupon) => void;
  clearCoupon: () => void;
  setDeliveryAddress: (a: string, c: { lat: number; lng: number }) => void;
  setDeliveryCost: (c: number) => void;
  clearDelivery: () => void;
  getSubtotal: () => number;
  getDiscount: () => number;
  getTotal: () => number;
  getItemCount: () => number;
}

function updateCartLine(items: CartItem[], id: string, changes: Partial<Pick<CartItem, 'addOns' | 'ingredientes' | 'price' | 'pizzaMitades'>>, split = false): CartItem[] {
  const index = items.findIndex((item) => item.cartItemId === id);
  if (index === -1) return items;
  const item = items[index];
  const updated = { ...item, ...changes };
  updated.cartItemId = generateCartItemId(item._id, updated.addOns, updated.ingredientes);
  if (updated.cartItemId === id) return items.map((entry, i) => i === index ? updated : entry);

  const quantity = split ? 1 : item.quantity;
  const other = items.find((entry) => entry.cartItemId === updated.cartItemId);
  const next = [...items];
  if (item.quantity > quantity) next[index] = { ...item, quantity: item.quantity - quantity };
  else next.splice(index, 1);
  if (other) return next.map((entry) => entry === other ? { ...updated, quantity: entry.quantity + quantity } : entry);
  next.splice(index + (item.quantity > quantity ? 1 : 0), 0, { ...updated, quantity });
  return next;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      deliveryType: null,
      paymentMethod: null,
      coupon: null,
      deliveryAddress: '',
      deliveryCoordinates: null,
      deliveryCost: 0,

      addToCart: (product, addOns, ingredientes = []) => {
        set((prev) => {
          const id = generateCartItemId(product._id, addOns, ingredientes);
          const maxStock = product.controlStock === true ? (product.stock ?? 0) : Infinity;
          const currentUnits = prev.items.reduce((sum, item) => item._id === product._id ? sum + item.quantity : sum, 0);
          if (currentUnits >= maxStock) return prev;
          const exists = prev.items.find((item) => item.cartItemId === id);
          if (exists) {
            return {
              items: prev.items.map((item) =>
                item.cartItemId === id ? { ...item, quantity: item.quantity + 1 } : item
              ),
            };
          }
          return {
            items: [
              ...prev.items,
              { ...product, quantity: 1, addOns, ingredientes, cartItemId: id },
            ],
          };
        });
      },

      removeFromCart: (cartItemId: string) => {
        set((prev) => {
          const item = prev.items.find((i) => i.cartItemId === cartItemId);
          if (!item) return prev;
          if (item.quantity > 1) {
            return {
              items: prev.items.map((i) =>
                i.cartItemId === cartItemId ? { ...i, quantity: i.quantity - 1 } : i
              ),
            };
          }
          return { items: prev.items.filter((i) => i.cartItemId !== cartItemId) };
        });
      },

      updateCartItemAddOns: (id, addOns) => set((state) => ({ items: updateCartLine(state.items, id, { addOns }, true) })),
      updateCartItemIngredientes: (id, ingredientes, { price, pizzaMitades }) => set((state) => ({ items: updateCartLine(state.items, id, { ingredientes, price, pizzaMitades }) })),

      clearCart: () => set({ items: [], coupon: null, deliveryCost: 0, deliveryCoordinates: null, deliveryAddress: '', deliveryType: null, paymentMethod: null }),
      setDeliveryType: (t) => { set({ deliveryType: t }); if (t === 'pickup') get().clearDelivery(); },
      setPaymentMethod: (m) => set({ paymentMethod: m }),
      setCoupon: (c) => set({ coupon: c }),
      clearCoupon: () => set({ coupon: null }),
      setDeliveryAddress: (a, c) => set({ deliveryAddress: a, deliveryCoordinates: c }),
      setDeliveryCost: (c) => set({ deliveryCost: c }),
      clearDelivery: () => set({ deliveryAddress: '', deliveryCoordinates: null, deliveryCost: 0 }),

      getSubtotal: () => get().items.reduce((sum, item) => sum + cartLineTotal(item), 0),
      getDiscount: () => (get().coupon ? (get().getSubtotal() * get().coupon!.discountPercent) / 100 : 0),
      getTotal: () => get().getSubtotal() - get().getDiscount() + get().deliveryCost,
      getItemCount: () => get().items.reduce((c, i) => c + i.quantity, 0),
    }),
    {
      name: 'la25-cart',
      version: 3,
      migrate: (persisted) => {
        const saved = persisted as Partial<CartState> & { items?: (CartItem & { addons?: SelectedAddOn[] })[] } | undefined;
        const merged = new Map<string, CartItem>();
        for (const item of saved?.items ?? []) {
          const legacy = item as CartItem & { addons?: SelectedAddOn[]; product?: Product };
          const addOns = legacy.addOns ?? legacy.addons ?? [];
          const cartItemId = legacy.cartItemId ?? generateCartItemId(legacy.product?._id ?? legacy._id, addOns, legacy.ingredientes);
          const previous = merged.get(cartItemId);
          merged.set(cartItemId, { ...legacy, addOns, cartItemId, quantity: (previous?.quantity ?? 0) + (item.quantity || 1) });
        }
        const paymentMethod = String(saved?.paymentMethod) === 'transferencia' ? 'transfer' : saved?.paymentMethod;
        return { ...saved, items: [...merged.values()], paymentMethod };
      },
    }
  )
);

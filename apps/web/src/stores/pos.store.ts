import { create } from 'zustand';
import { CartItem, SelectedAddOn, Product, OpcionElegida } from '@/types';
import { cartLineTotal } from '@/utils/product-pricing';

let itemSequence = 0;

interface POSState {
  items: CartItem[];
  searchQuery: string;
  selectedCategory: string | null;
  addItem: (product: Product, quantity: number, addons: SelectedAddOn[], ingredientes?: OpcionElegida[]) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  updateAddOns: (itemId: string, addOns: SelectedAddOn[]) => void;
  clearCart: () => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (categoryId: string | null) => void;
  getSubtotal: () => number;
}

export const usePOSStore = create<POSState>((set, get) => ({
  items: [],
  searchQuery: '',
  selectedCategory: null,

  addItem: (product, quantity, addons, ingredientes = []) => {
    set((state) => {
      const alreadyAdded = state.items.reduce((total, item) => item._id === product._id ? total + item.quantity : total, 0);
      const available = product.controlStock ? (product.stock ?? 0) - alreadyAdded : Infinity;
      const units = Math.min(quantity, available);
      if (units <= 0) return state;
      return {
        items: [...state.items, { ...product, quantity: units, addOns: addons, ingredientes, cartItemId: product._id + '-' + ++itemSequence }],
      };
    });
  },

  removeItem: (itemId) => {
    set((state) => ({ items: state.items.filter((item) => item.cartItemId !== itemId) }));
  },

  updateQuantity: (itemId, quantity) => {
    if (quantity <= 0) { get().removeItem(itemId); return; }
    set((state) => ({
      items: state.items.map((i) => {
        if (i.cartItemId !== itemId) return i;
        if (i.controlStock === true) {
          const otherUnits = state.items.reduce((total, other) => other._id === i._id && other.cartItemId !== itemId ? total + other.quantity : total, 0);
          quantity = Math.max(1, Math.min(quantity, (i.stock ?? 0) - otherUnits));
        }
        return { ...i, quantity };
      }),
    }));
  },

  updateAddOns: (itemId: string, addOns: SelectedAddOn[]) => {
    set((state) => ({ items: state.items.map((i) => i.cartItemId === itemId ? { ...i, addOns } : i) }));
  },

  clearCart: () => {
    set({ items: [] });
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  setSelectedCategory: (categoryId) => set({ selectedCategory: categoryId }),

  getSubtotal: () => get().items.reduce((sum, item) => sum + cartLineTotal(item), 0),
}));

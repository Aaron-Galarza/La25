'use client';

import { useState } from 'react';
import { ProductConfigurator } from '@/features/menu/components/ProductConfigurator';
import { useCartStore } from '@/stores/cart.store';
import { cartLineTotal } from '@/utils/product-pricing';
import { availableAddons, toggleAddon } from '@/utils/addons';
import { MediaImage } from '@/components/common/MediaImage';
import { CartItem as CartItemType, Addon, Category, SelectedAddOn, OpcionElegida, Product } from '@/types';
import { Trash2 } from 'lucide-react';
import { formatCurrency } from '@/utils/format';
import { AddOnSelector } from '@/components/common/AddOnSelector';

interface CartItemProps {
  item: CartItemType;
  allAdditionals: Addon[];
  allCategories: Category[];
  onIncrement: (addOns: SelectedAddOn[]) => void;
  onDecrement: (cartItemId: string) => void;
  onUpdateAddOns: (cartItemId: string, newAddOns: SelectedAddOn[]) => void;
  onUpdateIngredientes: (id: string, ingredientes: OpcionElegida[], updatedProduct: Product) => void;
  onRemove: (cartItemId: string) => void;
}

export function CartItem({
  item, allAdditionals, allCategories,
  onIncrement, onDecrement, onUpdateAddOns, onUpdateIngredientes, onRemove,
}: CartItemProps) {
  const [configuring, setConfiguring] = useState(false);
  const title = item.title || item.name;
  const img = item.image || item.imageUrl;
  const addOns = item.addOns;
  const subtotal = cartLineTotal(item);
  const maxStock = item.controlStock === true ? (item.stock ?? 0) : Infinity;
  const unitsInCart = useCartStore((state) => state.items.reduce((total, entry) => entry._id === item._id ? total + entry.quantity : total, 0));
  const atMaxStock = unitsInCart >= maxStock;

  const available = availableAddons(allAdditionals, item.category, allCategories);
  const handleToggleAddon = (addon: Addon) => onUpdateAddOns(item.cartItemId, toggleAddon(addOns, addon));

  return (
    <div className="rounded-xl border border-[#e0e0e0] bg-white p-3 shadow-sm">
      {configuring && <ProductConfigurator product={item} initialIngredientes={item.ingredientes} onConfirm={(product, options) => onUpdateIngredientes(item.cartItemId, options, product)} onClose={() => setConfiguring(false)} />}
      <div className="flex gap-3">
        {img && (
          <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-[#f5f5f5] max-sm:h-16 max-sm:w-16">
            <MediaImage width={80} height={80} src={img} alt={title} className="h-full w-full object-cover" loading="lazy" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#212121] font-[var(--font-montserrat)]">{title}</h3>

          <div className="mt-1 flex items-center gap-2">
            <span className="text-xs text-[#757575] font-[var(--font-open-sans)]">Cantidad:</span>
            {item.ingredientes?.map((option) => <p key={option.grupoId + ':' + option.ingredienteId} className="text-xs text-neutral-700">{option.grupoNombre}: {option.ingredienteNombre} ×{option.cantidad}</p>)}
          {item.tipoProducto === 'configurable' && <button type="button" onClick={() => setConfiguring(true)} className="text-xs font-semibold text-brand-ink">Editar personalización</button>}
          <div className="flex items-center gap-1">
              <button onClick={() => onDecrement(item.cartItemId)} aria-label="Disminuir cantidad" className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e0e0e0] text-sm font-bold text-[#757575] transition hover:border-brand hover:text-brand-ink">-</button>
              <span className="w-6 text-center text-sm font-bold text-[#212121]">{item.quantity}</span>
              <button
                onClick={() => onIncrement(item.addOns)}
                disabled={atMaxStock}
                aria-label={atMaxStock ? 'Stock máximo alcanzado' : 'Incrementar cantidad'}
                className={`flex h-7 w-7 items-center justify-center rounded-full border border-[#e0e0e0] text-sm font-bold transition ${
                  atMaxStock ? 'cursor-not-allowed text-gray-300' : 'text-[#757575] hover:border-brand hover:text-brand-ink'
                }`}>+</button>
            </div>
          </div>

          {available.length > 0 && (
            <div className="mt-2">
              <p className="mb-1.5 text-xs text-[#757575] font-[var(--font-open-sans)]">Adicionales disponibles:</p>
              <AddOnSelector
                availableAddOns={available}
                selectedAddOns={addOns}
                onToggle={handleToggleAddon}
              />
            </div>
          )}

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-[#212121] font-[var(--font-open-sans)]">Subtotal: {formatCurrency(subtotal)}</p>
            <button onClick={() => onRemove(item.cartItemId)} className="flex items-center gap-1 rounded-full border border-brand px-3 py-1 text-xs font-semibold text-brand-ink transition hover:bg-brand hover:text-black">
              <Trash2 size={12} /> Eliminar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

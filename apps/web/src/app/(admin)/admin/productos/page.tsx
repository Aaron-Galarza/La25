'use client';

import { useState } from 'react';
import { IngredientsManager } from '@/features/admin/productos/components/IngredientsManager';
import { OptionGroupsManager } from '@/features/admin/productos/components/OptionGroupsManager';
import { Package } from 'lucide-react';
import { CategoriesManager } from '@/features/admin/productos/components/CategoriesManager';
import { ProductsManager } from '@/features/admin/productos/components/ProductsManager';
import { AdditionalsManager } from '@/features/admin/productos/components/AdditionalsManager';

export default function ProductosPage() {
  const [ingredientsVersion, setIngredientsVersion] = useState(0);
  const [groupsVersion, setGroupsVersion] = useState(0);
  return (
    <div className="cart-bg min-h-screen p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-xl sm:text-2xl font-extrabold font-[var(--font-montserrat)] text-[#212121] mb-1 flex items-center gap-2">
          <Package size={22} /> Menu
        </h1>
        <p className="text-xs sm:text-sm text-[#757575] mb-4">Administrá categorías, ingredientes, grupos de opciones, productos y adicionales del menú.</p>
        <div className="space-y-6">
          <CategoriesManager />
          <IngredientsManager onChanged={() => setIngredientsVersion((version) => version + 1)} />
          <OptionGroupsManager ingredientsVersion={ingredientsVersion} onChanged={() => setGroupsVersion((version) => version + 1)} />
          <ProductsManager groupsVersion={groupsVersion} />
          <AdditionalsManager />
        </div>
      </div>
    </div>
  );
}

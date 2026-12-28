import type { Addon, Category, Product, SelectedAddOn } from '@/types';

export function addonName(addon: Addon): string {
  return addon.title || addon.name || '';
}

export function availableAddons(addons: Addon[], category: Product['category'], known: Category[] = []): Addon[] {
  const id = typeof category === 'object' && category
    ? category._id
    : known.find((entry) => entry.name === category)?._id ?? category;
  return addons.filter((addon) => {
    const categories = addon.categories ?? addon.associatedProductCategories;
    return !categories?.length || (typeof id === 'string' && categories.includes(id));
  });
}

export function toggleAddon(selected: SelectedAddOn[], addon: Addon): SelectedAddOn[] {
  return selected.some((entry) => entry._id === addon._id)
    ? selected.filter((entry) => entry._id !== addon._id)
    : [...selected, { _id: addon._id, name: addonName(addon), price: addon.price, quantity: 1 }];
}

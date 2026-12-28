import type { OpcionElegida } from '@/types';

export function OrderIngredients({ options }: { options?: OpcionElegida[] }) {
  if (!options?.length) return null;
  return (
    <ul className="ml-3 text-xs text-neutral-700">
      {options.map((option) => (
        <li key={option.grupoId + ':' + option.ingredienteId}>
          {option.grupoNombre}: {option.ingredienteNombre}{option.cantidad > 1 && ' ×' + option.cantidad}
        </li>
      ))}
    </ul>
  );
}

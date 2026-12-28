import { IProduct, ProductModel } from './products.model';
import { IGrupoOpciones } from '../option-groups/optionGroups.model';
import { IOpcion } from '../options/options.model';
import { HALF_PIZZA_STEPS, HalfPizzaPricing, OptionGroupType } from '../../constants';

export interface ResolvedOption {
  ingredienteId: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  permiteCantidad: boolean;
  cantidadMaxima: number;
  orden: number;
}

export interface ResolvedGroup {
  grupoId: string;
  nombre: string;
  descripcion?: string;
  tipo: OptionGroupType;
  obligatorio: boolean;
  minimo: number;
  maximo: number;
  orden: number;
  ingredientes: ResolvedOption[];
}

export interface ResolvedConfiguration {
  productoId: string;
  tipoProducto: string;
  grupos: ResolvedGroup[];
  reglaMitades?: HalfPizzaPricing;
}

// Combina los grupos reutilizables con la configuración específica del producto
// (orden de pasos, mínimos/máximos y subconjunto de ingredientes habilitados).
// La configuración del producto tiene prioridad sobre los valores del grupo.
export async function resolveProductConfiguration(product: IProduct): Promise<ResolvedConfiguration> {
  if (product.pizzaMitades) {
    const { sabores, regla } = product.pizzaMitades;
    const category = product.populated('category') ?? product.category;
    const available = regla ? await ProductModel.find({
      _id: { $in: sabores }, category, active: true, tipoProducto: { $ne: 'configurable' },
      $or: [{ controlStock: { $ne: true } }, { stock: { $gt: 0 } }],
    }).select('title description price').lean() : [];
    const byId = new Map(available.map((pizza) => [String(pizza._id), pizza]));
    const ingredientes = sabores.flatMap((id, orden) => {
      const pizza = byId.get(String(id));
      return pizza ? [{ ingredienteId: String(id), nombre: pizza.title, descripcion: pizza.description,
        precio: pizza.price, permiteCantidad: false, cantidadMaxima: 1, orden }] : [];
    });
    return {
      productoId: String(product._id), tipoProducto: 'configurable', reglaMitades: regla,
      grupos: ingredientes.length < 2 ? [] : HALF_PIZZA_STEPS.map((grupoId, orden) => ({
        grupoId, nombre: orden === 0 ? 'Primera mitad' : 'Segunda mitad', tipo: 'unico',
        obligatorio: true, minimo: 1, maximo: 1, orden, ingredientes,
      })),
    };
  }
  const grupos: ResolvedGroup[] = [];

  for (const assoc of product.tipoProducto === 'configurable' ? product.gruposOpciones || [] : []) {
    const group = assoc.grupo as unknown as IGrupoOpciones;
    if (!group || typeof group === 'string' || !group.activo) continue;

    const enabledIds = (assoc.ingredientes || []).map((o) => String(o));
    const ingredientes: ResolvedOption[] = [];

    for (const go of group.ingredientes || []) {
      const ing = go.ingrediente as unknown as IOpcion;
      if (!ing || typeof ing === 'string') continue;
      if (!ing.activo || !ing.disponible) continue;
      if (go.activo === false) continue;
      if (enabledIds.length > 0 && !enabledIds.includes(String(ing._id))) continue;

      ingredientes.push({
        ingredienteId: String(ing._id),
        nombre: ing.nombre,
        descripcion: ing.descripcion,
        precio: go.precioEspecial != null ? go.precioEspecial : ing.precio,
        permiteCantidad: !!go.permiteCantidad,
        cantidadMaxima: go.cantidadMaxima ?? 1,
        orden: go.orden ?? 0,
      });
    }

    ingredientes.sort((a, b) => a.orden - b.orden);

    grupos.push({
      grupoId: String(group._id),
      nombre: group.nombre,
      descripcion: group.descripcion,
      tipo: group.tipo,
      obligatorio: assoc.obligatorio ?? group.obligatorio,
      minimo: assoc.minimo ?? group.minimo,
      maximo: assoc.maximo ?? group.maximo,
      orden: assoc.orden ?? 0,
      ingredientes,
    });
  }

  grupos.sort((a, b) => a.orden - b.orden);

  return {
    productoId: String(product._id),
    tipoProducto: product.tipoProducto ?? 'simple',
    grupos,
  };
}

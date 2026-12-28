import { z } from 'zod';
import { PRODUCT_TYPES, HALF_PIZZA_PRICING } from '../../constants';

const ProductGroupAssociationSchema = z.object({
  grupo: z.string().regex(/^[a-f0-9]{24}$/i, 'El grupo de opciones es inválido'),
  orden: z.number().default(0),
  obligatorio: z.boolean().nullable().optional(),
  minimo: z.number().int().min(0, 'El mínimo no puede ser negativo').nullable().optional(),
  maximo: z.number().int().min(1, 'El máximo debe ser al menos 1').nullable().optional(),
  ingredientes: z.array(z.string().regex(/^[a-f0-9]{24}$/i)).optional(),
});

const ProductBaseSchema = z.object({
  title: z.string().min(1, 'El título es requerido'),
  description: z.string().optional(),
  price: z.number().positive('El precio debe ser positivo'),
  image: z.string().url().optional().or(z.literal('')),
  category: z.string().min(1, 'La categoría es requerida'),
  active: z.boolean().optional(),
  controlStock: z.boolean().optional(),
  stock: z.number().min(0).optional(),
  tipoProducto: z.enum(PRODUCT_TYPES).optional(),
  order: z.number().optional(),
  gruposOpciones: z.array(ProductGroupAssociationSchema).optional(),
  pizzaMitades: z.object({
    sabores: z.array(z.string().regex(/^[a-f0-9]{24}$/i)).min(2)
      .refine((ids) => new Set(ids).size === ids.length, 'Los sabores deben ser distintos'),
    regla: z.enum(HALF_PIZZA_PRICING).optional(),
  }).optional(),
});

function validSteps(product: { tipoProducto?: string; gruposOpciones?: { grupo: string }[]; pizzaMitades?: object }) {
  if (product.pizzaMitades) return product.tipoProducto !== 'simple' && !product.gruposOpciones?.length;
  const groups = product.gruposOpciones;
  if (!groups) return true;
  return (product.tipoProducto !== 'configurable' || groups.length > 0)
    && new Set(groups.map((step) => step.grupo)).size === groups.length;
}

export const ProductCreateSchema = ProductBaseSchema.refine((product) => validSteps({ ...product, gruposOpciones: product.gruposOpciones ?? [] }), 'Asigná al menos un paso y no repitas grupos.');
export const ProductUpdateSchema = ProductBaseSchema.partial().refine(validSteps, 'Asigná al menos un paso y no repitas grupos.');

export type ProductCreate = z.infer<typeof ProductCreateSchema>;
export type ProductUpdate = z.infer<typeof ProductUpdateSchema>;
export type ProductGroupAssociationInput = z.infer<typeof ProductGroupAssociationSchema>;

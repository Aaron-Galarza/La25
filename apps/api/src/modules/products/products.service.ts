import mongoose from 'mongoose';
import { ProductModel, IProduct } from './products.model';
import { GrupoOpcionesModel } from '../option-groups/optionGroups.model';
import { AppError } from '../../utils/appError';
import { CategoriaModel } from '../categories/categories.model';
import { makeCrud } from '../../utils/crudFactory';
import { resolveProductConfiguration } from './productConfig.resolver';

export const GROUP_POPULATE = {
  path: 'gruposOpciones.grupo',
  populate: { path: 'ingredientes.ingrediente', select: 'nombre descripcion precio activo disponible orden' },
};

async function validateSteps(steps: IProduct['gruposOpciones'] = []) {
  const groups = await GrupoOpcionesModel.find({ _id: { $in: steps.map((step) => step.grupo) } });
  if (groups.length !== steps.length) throw new AppError('Uno de los grupos no existe o está repetido.', 400);
  for (const step of steps) {
    const group = groups.find((entry) => String(entry._id) === String(step.grupo))!;
    const min = step.minimo ?? group.minimo;
    const max = step.maximo ?? group.maximo;
    const ids = new Set(group.ingredientes.map(({ ingrediente }) => String(ingrediente)));
    if (min > max || (group.tipo === 'unico' && max !== 1) || step.ingredientes?.some((id) => !ids.has(String(id)))) {
      throw new AppError('Revisá los límites y los ingredientes del grupo ' + group.nombre + '.', 400);
    }
  }
}

async function validateHalfPizza(data: Partial<IProduct>) {
  if (!data.pizzaMitades) return;
  const { sabores } = data.pizzaMitades;
  if (data.tipoProducto !== 'configurable' || data.gruposOpciones?.length) {
    throw new AppError('La pizza mitad y mitad usa los pasos de sabores.', 400);
  }
  const count = await ProductModel.countDocuments({
    _id: { $in: sabores }, category: data.category, tipoProducto: { $ne: 'configurable' },
    pizzaMitades: { $exists: false },
  });
  if (sabores.length < 2 || count !== sabores.length) {
    throw new AppError('Los sabores deben ser pizzas distintas de la misma categoría.', 400);
  }
}

const crud = makeCrud(ProductModel);

export const ProductsService = {
  ...crud,

  create: async (data: Partial<IProduct>) => {
    await validateHalfPizza(data);
    if (data.gruposOpciones?.length) await validateSteps(data.gruposOpciones);
    return ProductModel.create(data);
  },

  viewPublic: async (): Promise<IProduct[]> => {
    const products = await ProductModel.aggregate([
      { $match: { active: true } },
      {
        $lookup: {
          from: CategoriaModel.collection.name,
          localField: 'category',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $match: { 'category.active': true } },
      { $unwind: '$category' },
      { $sort: { 'category.order': 1, order: 1 } },
      {
        $addFields: {
          category: { _id: '$category._id', name: '$category.name', order: '$category.order' },
        },
      },
    ]);
    return products as IProduct[];
  },

  viewAll: async (includeInactive = false): Promise<IProduct[]> => {
    const filter = includeInactive ? {} : { active: true };
    return await ProductModel.find(filter)
      .populate('category', 'name order')
      .populate(GROUP_POPULATE)
      .sort({ 'category.order': 1, order: 1 });
  },

  viewById: async (id: string): Promise<IProduct | null> => {
    if (!mongoose.isObjectIdOrHexString(id)) return null;
    return await ProductModel.findById(id)
      .populate('category')
      .populate(GROUP_POPULATE);
  },

  viewDetailedById: async (id: string) => {
    if (!mongoose.isObjectIdOrHexString(id)) return null;
    const product = await ProductModel.findById(id)
      .populate('category', 'name order')
      .populate(GROUP_POPULATE);

    if (!product || !product.active || !product.category ||
        !await CategoriaModel.exists({ _id: product.category._id, active: true })) return null;

    const configuracion = await resolveProductConfiguration(product);
    return { ...product.toObject(), configuracion };
  },

  toggleActive: async (id: string) => {
    const product = await crud.viewById(id);
    if (product?.pizzaMitades && !product.active) await validateHalfPizza(product.toObject());
    return crud.toggleActive(id);
  },

  modify: async (id: string, updateData: Partial<IProduct>): Promise<IProduct | null> => {
    if (!mongoose.isObjectIdOrHexString(id)) return null;
    const product = await ProductModel.findById(id);
    if (!product) return null;

    const type = updateData.tipoProducto ?? product.tipoProducto;
    const steps = updateData.gruposOpciones ?? product.gruposOpciones;
    const pizzaMitades = updateData.pizzaMitades ?? product.pizzaMitades;
    await validateHalfPizza({
      pizzaMitades, tipoProducto: type, gruposOpciones: steps,
      category: updateData.category ?? product.category,
    });
    if (!pizzaMitades && type === 'configurable' && !steps?.length) {
      throw new AppError('Asigná al menos un paso al producto.', 400);
    }
    if (updateData.gruposOpciones?.length) await validateSteps(updateData.gruposOpciones);

    return ProductModel.findByIdAndUpdate(id, updateData, { returnDocument: 'after', runValidators: true })
      .populate('category')
      .populate(GROUP_POPULATE);
  },
};

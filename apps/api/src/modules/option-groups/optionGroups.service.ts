import mongoose from 'mongoose';
import { ProductModel } from '../products/products.model';
import { OpcionModel } from '../options/options.model';
import { AppError } from '../../utils/appError';
import { GrupoOpcionesModel, IGrupoOpciones } from './optionGroups.model';
import { makeCrud } from '../../utils/crudFactory';

const POPULATE = {
  path: 'ingredientes.ingrediente',
  select: 'nombre descripcion precio activo disponible orden',
};

const crud = makeCrud(GrupoOpcionesModel, 'activo');

async function validateOptions(options: IGrupoOpciones['ingredientes']) {
  const ids = options.map((item) => item.ingrediente);
  const count = await OpcionModel.countDocuments({ _id: { $in: ids } });
  if (count !== ids.length) throw new AppError('Un ingrediente no existe o está repetido.', 400);
}

export const OptionGroupsService = {
  ...crud,

  create: async (data: Partial<IGrupoOpciones>) => {
    if (data.ingredientes) await validateOptions(data.ingredientes);
    return crud.create(data);
  },

  modify: async (id: string, data: Partial<IGrupoOpciones>) => {
    if (data.ingredientes) await validateOptions(data.ingredientes);
    return crud.modify(id, data);
  },

  deleteById: async (id: string) => {
    if (!mongoose.isObjectIdOrHexString(id)) return false;
    if (await ProductModel.exists({ 'gruposOpciones.grupo': id })) {
      throw new AppError('Quitá el grupo de los productos que lo usan antes de borrarlo.', 409);
    }
    return crud.deleteById(id);
  },

  viewPublic: async () => {
    return await GrupoOpcionesModel.find({ activo: true })
      .sort({ createdAt: 1 })
      .populate(POPULATE)
      .lean();
  },

  viewAll: async () => {
    return await GrupoOpcionesModel.find()
      .sort({ createdAt: 1 })
      .populate(POPULATE)
      .lean();
  },

  viewById: async (id: string) => {
    if (!mongoose.isObjectIdOrHexString(id)) return null;
    return await GrupoOpcionesModel.findById(id).populate(POPULATE);
  },
};

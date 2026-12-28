import { OpcionModel } from './options.model';
import mongoose from 'mongoose';
import { GrupoOpcionesModel } from '../option-groups/optionGroups.model';
import { AppError } from '../../utils/appError';
import { makeCrud } from '../../utils/crudFactory';

const crud = makeCrud(OpcionModel, 'activo');

export const OptionsService = {
  ...crud,

  deleteById: async (id: string) => {
    if (!mongoose.isObjectIdOrHexString(id)) return false;
    if (await GrupoOpcionesModel.exists({ 'ingredientes.ingrediente': id })) {
      throw new AppError('Quitá el ingrediente de sus grupos antes de borrarlo.', 409);
    }
    return crud.deleteById(id);
  },

  viewPublic: async () => {
    return await OpcionModel.find({ activo: true })
      .sort({ orden: 1, nombre: 1 })
      .lean();
  },
};

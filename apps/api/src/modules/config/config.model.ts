import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDayRange {
  open: string;
  close: string;
}

export interface IDaySchedule {
  day: string;
  isStoreOpen: boolean;
  ranges?: IDayRange[];
  openTime?: string;
  closeTime?: string;
}

export interface IConfig extends Document {
  isOpen: boolean;
  isEmergencyClosed: boolean;
  emergencyMessage: string;
  dailySchedule: IDaySchedule[];
  isAllClose: boolean;
  banner: string;
  createdAt: Date;
  updatedAt: Date;
}

interface IConfigModel extends Model<IConfig> {
  getOrCreateConfig(): Promise<IConfig>;
}

const dayRangeSchema = new Schema<IDayRange>(
  {
    open: { type: String, required: true },
    close: { type: String, required: true },
  },
  { _id: false }
);

const dayScheduleSchema = new Schema<IDaySchedule>(
  {
    day: { type: String, required: true },
    isStoreOpen: { type: Boolean, required: true },
    ranges: { type: [dayRangeSchema], default: undefined },
    openTime: String,
    closeTime: String,
  },
  { _id: false }
);

const configSchema = new Schema<IConfig>(
  {
    isOpen: { type: Boolean, default: true },
    isEmergencyClosed: { type: Boolean, default: false },
    emergencyMessage: { type: String, default: '' },
    dailySchedule: [dayScheduleSchema],
    isAllClose: { type: Boolean, default: false },
    banner: { type: String, default: '' },
  },
  { timestamps: true }
);

const CONFIG_ID = new mongoose.Types.ObjectId('000000000000000000000001');

configSchema.statics.getOrCreateConfig = async function () {
  const existing = await this.findOne().sort({ _id: 1 });
  if (existing) return existing;
  return this.findOneAndUpdate({ _id: CONFIG_ID }, { $setOnInsert: { dailySchedule: [] } }, {
    upsert: true, returnDocument: 'after', setDefaultsOnInsert: true,
  });
};

export const ConfigModel = mongoose.model<IConfig, IConfigModel>('Config', configSchema);

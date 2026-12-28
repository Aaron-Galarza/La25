import { shopClock } from '../../utils/dateRange';
import { ConfigModel, IConfig, IDayRange, IDaySchedule } from './config.model';

const SPANISH_DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

function rangesFor(day?: IDaySchedule): IDayRange[] {
  if (!day?.isStoreOpen) return [];
  if (day.ranges) return day.ranges;
  return day.openTime && day.closeTime ? [{ open: day.openTime, close: day.closeTime }] : [];
}

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export const ConfigService = {
  getStatus: async (): Promise<IConfig> => {
    return await ConfigService.getOrCreateConfig();
  },

  availability(config: IConfig) {
    const now = shopClock();
    const dayIndex = now.getUTCDay();
    const currentMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
    const todayRanges = rangesFor(config.dailySchedule?.find((day) => day.day === SPANISH_DAYS[dayIndex]));
    const yesterdayRanges = rangesFor(config.dailySchedule?.find((day) => day.day === SPANISH_DAYS[(dayIndex + 6) % 7]));
    const carryover = yesterdayRanges.find(({ open, close }) => close <= open && currentMinutes < toMinutes(close));
    const current = todayRanges.find(({ open, close }) =>
      currentMinutes >= toMinutes(open) && (close <= open || currentMinutes < toMinutes(close))
    );
    const activeRange = config.isOpen && !config.isEmergencyClosed ? current ?? carryover ?? null : null;
    return { todayRanges, activeRange, startedPreviousDay: Boolean(activeRange && !current) };
  },

  isOpenNow: (config: IConfig): boolean => Boolean(ConfigService.availability(config).activeRange),

  publicStatus: (config: IConfig) => ({
    ...config.toObject(),
    dailySchedule: config.dailySchedule?.map(({ day, isStoreOpen, ranges, openTime, closeTime }) => ({
      day, isStoreOpen, ranges: rangesFor({ day, isStoreOpen, ranges, openTime, closeTime }),
    })),
    ...ConfigService.availability(config),
  }),

  getOrCreateConfig: async (): Promise<IConfig> => {
    return await ConfigModel.getOrCreateConfig();
  },

  updateSchedule: async (dailySchedule: IDaySchedule[]): Promise<IConfig> => {
    const config = await ConfigModel.getOrCreateConfig();
    config.dailySchedule = dailySchedule;
    return config.save();
  },

  toggleEmergencyClosed: async (): Promise<IConfig | null> => {
    const config = await ConfigModel.getOrCreateConfig();
    return ConfigModel.findByIdAndUpdate(config._id, [{ $set: { isEmergencyClosed: { $not: ['$isEmergencyClosed'] } } }], { returnDocument: 'after', updatePipeline: true });
  },

  updateEmergencyMessage: async (message: string): Promise<IConfig | null> => {
    const config = await ConfigModel.getOrCreateConfig();
    return ConfigModel.findByIdAndUpdate(config._id, { emergencyMessage: message }, { returnDocument: 'after' });
  },

  updateBanner: async (banner: string): Promise<IConfig | null> => {
    const config = await ConfigModel.getOrCreateConfig();
    return ConfigModel.findByIdAndUpdate(config._id, { banner }, { returnDocument: 'after' });
  },
};

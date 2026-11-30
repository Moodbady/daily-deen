import type { PrayerSettings } from "./prayerTimes";
import type { PrayerKey } from "./schedule";

const SETTINGS_KEY = "daily-deen.settings";
const LOG_KEY = "daily-deen.log";
const DHIKR_KEY = "daily-deen.dhikr";
const TASBIH_KEY = "daily-deen.tasbih";

/* ---------- الإعدادات ---------- */

export function loadSettings(): PrayerSettings | null {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? (JSON.parse(raw) as PrayerSettings) : null;
  } catch {
    return null;
  }
}

export function saveSettings(settings: PrayerSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

/* ---------- سجل الصلوات ---------- */

/** لكل يوم (YYYY-MM-DD) الصلوات المسجّلة كـ true */
export type PrayerLog = Record<string, Partial<Record<PrayerKey, true>>>;

export function loadLog(): PrayerLog {
  try {
    const raw = localStorage.getItem(LOG_KEY);
    return raw ? (JSON.parse(raw) as PrayerLog) : {};
  } catch {
    return {};
  }
}

function saveLog(log: PrayerLog): void {
  localStorage.setItem(LOG_KEY, JSON.stringify(log));
}

/** يسجّل صلاة أو يلغي تسجيلها، ويعيد السجل المحدّث */
export function setPrayed(day: string, prayer: PrayerKey, value: boolean): PrayerLog {
  const log = loadLog();
  const entry = { ...(log[day] ?? {}) };
  if (value) {
    entry[prayer] = true;
  } else {
    delete entry[prayer];
  }
  log[day] = entry;
  saveLog(log);
  return log;
}

/* ---------- تقدم الأذكار ---------- */

/** لكل يوم، عدد التكرارات المنجزة لكل ذكر (بمعرّف الذكر) */
export type DhikrProgress = Record<string, Record<string, number>>;

export function loadDhikr(): DhikrProgress {
  try {
    const raw = localStorage.getItem(DHIKR_KEY);
    return raw ? (JSON.parse(raw) as DhikrProgress) : {};
  } catch {
    return {};
  }
}

/** يحدّد عدد تكرارات ذكر في يوم معيّن، ويعيد التقدم المحدّث */
export function setDhikrCount(day: string, id: string, count: number): DhikrProgress {
  const progress = loadDhikr();
  const entry = { ...(progress[day] ?? {}), [id]: Math.max(0, count) };
  progress[day] = entry;
  localStorage.setItem(DHIKR_KEY, JSON.stringify(progress));
  return progress;
}

/* ---------- المسبحة الحرة ---------- */

export interface TasbihState {
  count: number;
  /** 0 تعني بلا هدف */
  target: number;
}

export function loadTasbih(): TasbihState {
  try {
    const raw = localStorage.getItem(TASBIH_KEY);
    return raw ? (JSON.parse(raw) as TasbihState) : { count: 0, target: 33 };
  } catch {
    return { count: 0, target: 33 };
  }
}

export function saveTasbih(state: TasbihState): void {
  localStorage.setItem(TASBIH_KEY, JSON.stringify(state));
}

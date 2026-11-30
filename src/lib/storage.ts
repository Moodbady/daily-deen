import type { PrayerSettings } from "./prayerTimes";
import type { PrayerKey } from "./schedule";

const SETTINGS_KEY = "daily-deen.settings";
const LOG_KEY = "daily-deen.log";

/** سجل الصلوات: لكل يوم (YYYY-MM-DD) الصلوات المسجّلة كـ true */
export type PrayerLog = Record<string, Partial<Record<PrayerKey, true>>>;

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

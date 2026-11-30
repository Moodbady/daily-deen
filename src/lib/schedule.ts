import { getPrayerTimes, PrayerSettings } from "./prayerTimes";

/** الصلوات الخمس فقط، دون الشروق */
export type PrayerKey = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

export const PRAYER_KEYS: PrayerKey[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

export interface ScheduledPrayer {
  key: PrayerKey;
  at: Date;
  /** تاريخ اليوم الذي تنتمي إليه الصلاة بصيغة YYYY-MM-DD */
  dayKey: string;
}

/** يحوّل التاريخ إلى مفتاح يومي محلي بصيغة YYYY-MM-DD */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function prayersOfDay(settings: PrayerSettings, date: Date): ScheduledPrayer[] {
  const times = getPrayerTimes(settings, date);
  const key = dayKey(date);
  return PRAYER_KEYS.map((prayer) => ({ key: prayer, at: times[prayer], dayKey: key }));
}

/**
 * يعيد آخر صلاة بدأت (الحالية) وأول صلاة قادمة.
 * يأخذ الأيام الثلاثة (أمس واليوم وغداً) حتى يعمل قبل الفجر وبعد العشاء.
 */
export function getSchedule(
  settings: PrayerSettings,
  now: Date = new Date(),
): { last: ScheduledPrayer; next: ScheduledPrayer } {
  const all = [
    ...prayersOfDay(settings, addDays(now, -1)),
    ...prayersOfDay(settings, now),
    ...prayersOfDay(settings, addDays(now, 1)),
  ].sort((a, b) => a.at.getTime() - b.at.getTime());

  const nowMs = now.getTime();
  const next = all.find((p) => p.at.getTime() > nowMs)!;
  const last = [...all].reverse().find((p) => p.at.getTime() <= nowMs)!;

  return { last, next };
}

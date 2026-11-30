import type { DhikrGroupKey } from "./adhkar";
import { getPrayerTimes, PrayerSettings } from "./prayerTimes";

/**
 * يقترح مجموعة الأذكار المناسبة للوقت الحالي:
 * - من الفجر حتى الظهر: الصباح
 * - من العصر حتى العشاء: المساء
 * - من العشاء حتى الفجر: النوم
 * - بين الظهر والعصر: بعد الصلاة
 *
 * إن لم تتوفر الإعدادات (المدينة وطريقة الحساب) تُرجع الصباح.
 */
export function suggestGroup(settings: PrayerSettings | null, now: Date = new Date()): DhikrGroupKey {
  if (!settings) return "morning";

  const t = getPrayerTimes(settings, now);
  const n = now.getTime();

  if (n >= t.fajr.getTime() && n < t.dhuhr.getTime()) return "morning";
  if (n >= t.asr.getTime() && n < t.isha.getTime()) return "evening";
  if (n >= t.isha.getTime() || n < t.fajr.getTime()) return "sleep";
  return "afterPrayer";
}

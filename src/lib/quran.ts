import quranData from "../data/quran.json";

export interface Ayah {
  number: number;
  text: string;
}

export interface Surah {
  number: number;
  name: string;
  ayahs: Ayah[];
}

/**
 * يُملأ الملف عبر سكربت البناء (scripts/build-quran.mjs).
 * قبل ذلك يكون فارغاً، فيظهر في التطبيق تنبيه بدل الشاشة الفارغة.
 */
export const SURAHS = quranData as Surah[];

export const hasQuranText = SURAHS.length > 0;

export function getSurah(number: number): Surah | undefined {
  return SURAHS.find((s) => s.number === number);
}

/** يزيل التشكيل وبعض الاختلافات في الحروف لتسهيل البحث */
export function normalizeArabic(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "") // التشكيل والتطويل
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .trim();
}

export interface SearchHit {
  surah: number;
  surahName: string;
  ayah: number;
  text: string;
}

/** يبحث في كل الآيات ويعيد أول النتائج */
export function searchAyahs(query: string, limit = 50): SearchHit[] {
  const q = normalizeArabic(query);
  if (!q) return [];

  const hits: SearchHit[] = [];
  for (const surah of SURAHS) {
    for (const ayah of surah.ayahs) {
      if (normalizeArabic(ayah.text).includes(q)) {
        hits.push({ surah: surah.number, surahName: surah.name, ayah: ayah.number, text: ayah.text });
        if (hits.length >= limit) return hits;
      }
    }
  }
  return hits;
}

/** يحوّل الرقم إلى أرقام عربية-هندية */
export function toArabicDigits(n: number): string {
  return n.toLocaleString("ar-EG");
}

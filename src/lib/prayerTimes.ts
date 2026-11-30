import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  Madhab,
  HighLatitudeRule,
  PrayerTimes,
  Prayer,
} from "adhan";

/** طرق الحساب المدعومة في المرحلة الأولى */
export const CALCULATION_METHODS = {
  muslimWorldLeague: { label: "رابطة العالم الإسلامي", build: CalculationMethod.MuslimWorldLeague },
  ummAlQura: { label: "أم القرى", build: CalculationMethod.UmmAlQura },
  egyptian: { label: "الهيئة المصرية العامة للمساحة", build: CalculationMethod.Egyptian },
  isna: { label: "ISNA (أمريكا الشمالية)", build: CalculationMethod.NorthAmerica },
  karachi: { label: "كراتشي", build: CalculationMethod.Karachi },
} as const;

export type CalculationMethodKey = keyof typeof CALCULATION_METHODS;

export interface PrayerSettings {
  latitude: number;
  longitude: number;
  method: CalculationMethodKey;
  madhab: "shafi" | "hanafi";
  highLatitudeRule: "middleOfTheNight" | "seventhOfTheNight" | "twilightAngle";
}

export const DEFAULT_SETTINGS: PrayerSettings = {
  latitude: 30.0444, // القاهرة
  longitude: 31.2357,
  method: "egyptian",
  madhab: "shafi",
  highLatitudeRule: "middleOfTheNight",
};

const HIGH_LATITUDE_RULES: Record<PrayerSettings["highLatitudeRule"], HighLatitudeRule> = {
  middleOfTheNight: HighLatitudeRule.MiddleOfTheNight,
  seventhOfTheNight: HighLatitudeRule.SeventhOfTheNight,
  twilightAngle: HighLatitudeRule.TwilightAngle,
};

/** أسماء الصلوات بالعربية للعرض */
export const PRAYER_NAMES: Record<string, string> = {
  fajr: "الفجر",
  sunrise: "الشروق",
  dhuhr: "الظهر",
  asr: "العصر",
  maghrib: "المغرب",
  isha: "العشاء",
};

export interface DailyPrayerTimes {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  current: string | null;
  next: string | null;
}

/**
 * يحسب مواقيت يوم كامل محلياً دون اتصال بالإنترنت.
 * يعيد الصلوات الخمس والشروق، مع الصلاة الحالية والقادمة.
 */
export function getPrayerTimes(settings: PrayerSettings, date: Date = new Date()): DailyPrayerTimes {
  const coordinates = new Coordinates(settings.latitude, settings.longitude);

  const params: CalculationParameters = CALCULATION_METHODS[settings.method].build();
  params.madhab = settings.madhab === "hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  params.highLatitudeRule = HIGH_LATITUDE_RULES[settings.highLatitudeRule];

  const times = new PrayerTimes(coordinates, date, params);

  return {
    fajr: times.fajr,
    sunrise: times.sunrise,
    dhuhr: times.dhuhr,
    asr: times.asr,
    maghrib: times.maghrib,
    isha: times.isha,
    current: names(times.currentPrayer(date)),
    next: names(times.nextPrayer(date)),
  };
}

function names(prayer: Prayer): string | null {
  switch (prayer) {
    case Prayer.Fajr:
      return "fajr";
    case Prayer.Sunrise:
      return "sunrise";
    case Prayer.Dhuhr:
      return "dhuhr";
    case Prayer.Asr:
      return "asr";
    case Prayer.Maghrib:
      return "maghrib";
    case Prayer.Isha:
      return "isha";
    default:
      return null;
  }
}

/** ينسق الوقت بصيغة عربية (12 ساعة). خيار 24 ساعة يُضاف في شاشة الإعدادات */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString("ar", { hour: "2-digit", minute: "2-digit" });
}

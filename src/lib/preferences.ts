export type ThemeChoice = "auto" | "light" | "dark";

export const FONT_OPTIONS = [
  { label: "صغير", scale: 0.9 },
  { label: "متوسط", scale: 1 },
  { label: "كبير", scale: 1.15 },
  { label: "أكبر", scale: 1.3 },
] as const;

const THEME_KEY = "daily-deen.theme";
const FONT_KEY = "daily-deen.fontScale";
const BASE_FONT_PX = 18;

export function loadTheme(): ThemeChoice {
  const value = localStorage.getItem(THEME_KEY);
  return value === "light" || value === "dark" ? value : "auto";
}

export function saveTheme(theme: ThemeChoice): void {
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
}

export function loadFontScale(): number {
  const value = Number(localStorage.getItem(FONT_KEY));
  return FONT_OPTIONS.some((o) => o.scale === value) ? value : 1;
}

export function saveFontScale(scale: number): void {
  localStorage.setItem(FONT_KEY, String(scale));
  applyFontScale(scale);
}

/** يطبّق المظهر على الصفحة. "تلقائي" يترك الأمر لإعداد الجهاز */
export function applyTheme(theme: ThemeChoice): void {
  const root = document.documentElement;
  if (theme === "auto") {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = theme;
  }
}

export function applyFontScale(scale: number): void {
  document.documentElement.style.fontSize = `${BASE_FONT_PX * scale}px`;
}

/** يطبّق كل التفضيلات المحفوظة عند فتح التطبيق */
export function applySavedPreferences(): void {
  applyTheme(loadTheme());
  applyFontScale(loadFontScale());
}

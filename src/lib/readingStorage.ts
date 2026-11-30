const READING_KEY = "daily-deen.reading";
const BOOKMARKS_KEY = "daily-deen.bookmarks";

export interface ReadingPosition {
  surah: number;
  ayah: number;
}

export interface Bookmark extends ReadingPosition {
  addedAt: string;
}

export function loadReading(): ReadingPosition | null {
  try {
    const raw = localStorage.getItem(READING_KEY);
    return raw ? (JSON.parse(raw) as ReadingPosition) : null;
  } catch {
    return null;
  }
}

export function saveReading(position: ReadingPosition): void {
  localStorage.setItem(READING_KEY, JSON.stringify(position));
}

export function loadBookmarks(): Bookmark[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as Bookmark[]) : [];
  } catch {
    return [];
  }
}

/** يضيف علامة مرجعية أو يزيلها إن كانت موجودة، ويعيد القائمة المحدّثة */
export function toggleBookmark(surah: number, ayah: number): Bookmark[] {
  const list = loadBookmarks();
  const exists = list.some((b) => b.surah === surah && b.ayah === ayah);
  const updated = exists
    ? list.filter((b) => !(b.surah === surah && b.ayah === ayah))
    : [...list, { surah, ayah, addedAt: new Date().toISOString() }];
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
  return updated;
}

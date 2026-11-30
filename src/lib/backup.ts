/**
 * النسخ الاحتياطي: يجمع كل بيانات التطبيق (المفاتيح التي تبدأ بـ daily-deen.)
 * في ملف JSON واحد، ويستعيدها منه.
 */

const PREFIX = "daily-deen.";
const APP_ID = "daily-deen";
const BACKUP_VERSION = 1;

interface BackupFile {
  app: typeof APP_ID;
  version: number;
  exportedAt: string;
  data: Record<string, string>;
}

export function createBackup(): string {
  const data: Record<string, string> = {};

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(PREFIX)) {
      data[key] = localStorage.getItem(key) ?? "";
    }
  }

  const file: BackupFile = {
    app: APP_ID,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };

  return JSON.stringify(file, null, 2);
}

export type RestoreResult = { ok: true; count: number } | { ok: false; error: string };

export function restoreBackup(text: string): RestoreResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "الملف ليس بصيغة JSON صحيحة." };
  }

  if (!parsed || typeof parsed !== "object") {
    return { ok: false, error: "محتوى الملف غير صالح." };
  }

  const file = parsed as Partial<BackupFile>;
  if (file.app !== APP_ID || !file.data || typeof file.data !== "object") {
    return { ok: false, error: "هذا الملف ليس نسخة احتياطية من Daily Deen." };
  }

  const entries = Object.entries(file.data);
  for (const [key, value] of entries) {
    if (!key.startsWith(PREFIX) || typeof value !== "string") {
      return { ok: false, error: "محتوى النسخة الاحتياطية غير صالح." };
    }
    try {
      JSON.parse(value);
    } catch {
      return { ok: false, error: "بعض البيانات في الملف تالفة." };
    }
  }

  clearData();
  for (const [key, value] of entries) {
    localStorage.setItem(key, value);
  }

  return { ok: true, count: entries.length };
}

/** يحذف كل بيانات التطبيق من هذا الجهاز */
export function clearData(): void {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(PREFIX)) keys.push(key);
  }
  keys.forEach((key) => localStorage.removeItem(key));
}

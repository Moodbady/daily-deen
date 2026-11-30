import { useRef, useState } from "react";
import { clearData, createBackup, restoreBackup } from "../lib/backup";
import {
  FONT_OPTIONS,
  ThemeChoice,
  loadFontScale,
  loadTheme,
  saveFontScale,
  saveTheme,
} from "../lib/preferences";

interface Props {
  onEditLocation: () => void;
}

const THEME_OPTIONS: { key: ThemeChoice; label: string }[] = [
  { key: "auto", label: "حسب الجهاز" },
  { key: "light", label: "نهاري" },
  { key: "dark", label: "ليلي" },
];

export default function SettingsScreen({ onEditLocation }: Props) {
  const [theme, setTheme] = useState<ThemeChoice>(() => loadTheme());
  const [fontScale, setFontScale] = useState<number>(() => loadFontScale());
  const [message, setMessage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  function chooseTheme(next: ThemeChoice) {
    setTheme(next);
    saveTheme(next);
  }

  function chooseFont(scale: number) {
    setFontScale(scale);
    saveFontScale(scale);
  }

  function exportBackup() {
    const blob = new Blob([createBackup()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const date = new Date().toISOString().slice(0, 10);
    const link = document.createElement("a");
    link.href = url;
    link.download = `daily-deen-backup-${date}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage("تم تجهيز ملف النسخة الاحتياطية.");
  }

  async function importBackup(file: File) {
    const text = await file.text();
    const result = restoreBackup(text);
    if (result.ok) {
      setMessage("تمت الاستعادة بنجاح. سيُعاد تشغيل التطبيق...");
      window.setTimeout(() => window.location.reload(), 1000);
    } else {
      setMessage(result.error);
    }
  }

  function resetAll() {
    const confirmed = window.confirm(
      "سيتم حذف كل البيانات على هذا الجهاز: الإعدادات والسجل والأذكار والمصحف. هل أنت متأكد؟",
    );
    if (!confirmed) return;
    clearData();
    window.location.reload();
  }

  return (
    <main className="screen">
      <h1 className="title">الإعدادات</h1>

      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}

      <section className="card">
        <h2 className="section-title">المظهر</h2>
        <p className="muted">الوضع</p>
        <div className="chips">
          {THEME_OPTIONS.map((o) => (
            <button
              key={o.key}
              className={`chip ${theme === o.key ? "chip-active" : ""}`}
              onClick={() => chooseTheme(o.key)}
            >
              {o.label}
            </button>
          ))}
        </div>

        <p className="muted">حجم الخط</p>
        <div className="chips">
          {FONT_OPTIONS.map((o) => (
            <button
              key={o.scale}
              className={`chip ${fontScale === o.scale ? "chip-active" : ""}`}
              onClick={() => chooseFont(o.scale)}
            >
              {o.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">الموقع والحساب</h2>
        <p className="muted">تغيير الموقع، وطريقة حساب المواقيت، والمذهب في العصر.</p>
        <button className="btn btn-primary" onClick={onEditLocation}>
          تعديل الموقع وطريقة الحساب
        </button>
      </section>

      <section className="card">
        <h2 className="section-title">النسخ الاحتياطي</h2>
        <p className="muted">
          احفظ نسخة من بياناتك في ملف، واستعدها لاحقاً أو على جهاز آخر.
        </p>
        <button className="btn btn-primary" onClick={exportBackup}>
          تصدير نسخة احتياطية
        </button>
        <button className="btn btn-ghost" onClick={() => fileInput.current?.click()}>
          استعادة من ملف
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) importBackup(file);
            e.target.value = "";
          }}
        />
      </section>

      <section className="card">
        <h2 className="section-title">حول التطبيق</h2>
        <p className="muted">
          Daily Deen (إيمان يومي) تطبيق يعمل بدون إنترنت وبلا إعلانات.
        </p>
        <p className="muted">
          المواقيت محسوبة محلياً بمكتبة adhan. نص القرآن من مشروع Tanzil (tanzil.net)، ويُشترط ذكر
          المصدر وربطه بالموقع.
        </p>
      </section>

      <section className="card danger-zone">
        <h2 className="section-title">إعادة ضبط التطبيق</h2>
        <p className="muted">يحذف كل البيانات من هذا الجهاز. لا يمكن التراجع عنه، لذا صدّر نسخة أولاً.</p>
        <button className="btn btn-danger" onClick={resetAll}>
          حذف كل البيانات
        </button>
      </section>
    </main>
  );
}

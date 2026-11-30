import { useEffect, useState } from "react";
import { PRAYER_NAMES, PrayerSettings, formatTime } from "../lib/prayerTimes";
import { getSchedule, PrayerKey } from "../lib/schedule";
import { loadLog, PrayerLog, setPrayed } from "../lib/storage";

interface Props {
  settings: PrayerSettings;
  onOpenSettings: () => void;
}

/** يحوّل المدة المتبقية إلى صيغة HH:MM:SS */
function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(total / 3600)).padStart(2, "0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export default function HomeScreen({ settings, onOpenSettings }: Props) {
  const [now, setNow] = useState(() => new Date());
  const [log, setLog] = useState<PrayerLog>(() => loadLog());
  const [undo, setUndo] = useState<{ day: string; prayer: PrayerKey } | null>(null);

  // تحديث الساعة كل ثانية للعداد الحي
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // إخفاء زر التراجع بعد 6 ثوانٍ
  useEffect(() => {
    if (!undo) return;
    const id = setTimeout(() => setUndo(null), 6000);
    return () => clearTimeout(id);
  }, [undo]);

  const { last, next } = getSchedule(settings, now);
  const currentDone = Boolean(log[last.dayKey]?.[last.key]);
  const remaining = next.at.getTime() - now.getTime();
  const today = now.toLocaleDateString("ar", { weekday: "long", day: "numeric", month: "long" });

  function markCurrentPrayed() {
    if (currentDone) return;
    setLog(setPrayed(last.dayKey, last.key, true));
    setUndo({ day: last.dayKey, prayer: last.key });
  }

  function revert() {
    if (!undo) return;
    setLog(setPrayed(undo.day, undo.prayer, false));
    setUndo(null);
  }

  return (
    <main className="screen">
      <header className="header">
        <div>
          <h1 className="title">Daily Deen</h1>
          <p className="muted">{today}</p>
        </div>
        <button className="btn btn-ghost" onClick={onOpenSettings}>
          الإعدادات
        </button>
      </header>

      <section className="card card-hero">
        <p className="muted">الصلاة القادمة</p>
        <h2 className="next-name">{PRAYER_NAMES[next.key]}</h2>
        <p className="countdown" dir="ltr">
          {formatCountdown(remaining)}
        </p>
        <p className="muted">الساعة {formatTime(next.at)}</p>
      </section>

      <section className="card">
        <p className="muted">
          الصلاة الحالية: <strong>{PRAYER_NAMES[last.key]}</strong>
        </p>
        <button
          className={`btn ${currentDone ? "btn-done" : "btn-primary"}`}
          onClick={markCurrentPrayed}
          disabled={currentDone}
        >
          {currentDone ? "تم تسجيل الصلاة ✓" : "صليت"}
        </button>
      </section>

      {undo && (
        <div className="toast" role="status">
          <span>تم تسجيل {PRAYER_NAMES[undo.prayer]}</span>
          <button className="btn btn-ghost" onClick={revert}>
            تراجع
          </button>
        </div>
      )}
    </main>
  );
}

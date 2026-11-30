import { useState } from "react";
import {
  CALCULATION_METHODS,
  CalculationMethodKey,
  DEFAULT_SETTINGS,
  PrayerSettings,
} from "../lib/prayerTimes";

interface Props {
  initial?: PrayerSettings;
  onSave: (settings: PrayerSettings) => void;
  onCancel?: () => void;
}

export default function SetupScreen({ initial, onSave, onCancel }: Props) {
  const [form, setForm] = useState<PrayerSettings>(initial ?? DEFAULT_SETTINGS);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function useDeviceLocation() {
    if (!("geolocation" in navigator)) {
      setError("الموقع غير متاح على هذا الجهاز، أدخل الإحداثيات يدوياً.");
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({
          ...f,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }));
        setLocating(false);
      },
      () => {
        setError("تعذر تحديد الموقع. تأكد من السماح للتطبيق بالوصول إليه، أو أدخل الإحداثيات يدوياً.");
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
  }

  function save() {
    if (!Number.isFinite(form.latitude) || !Number.isFinite(form.longitude)) {
      setError("الإحداثيات غير صحيحة.");
      return;
    }
    if (Math.abs(form.latitude) > 90 || Math.abs(form.longitude) > 180) {
      setError("الإحداثيات خارج النطاق المسموح.");
      return;
    }
    onSave(form);
  }

  return (
    <main className="screen">
      <h1 className="title">إعداد Daily Deen</h1>
      <p className="muted">نحتاج موقعك لحساب مواقيت الصلاة بدقة. الحساب يتم على جهازك دون إنترنت.</p>

      <section className="card">
        <button className="btn btn-primary" onClick={useDeviceLocation} disabled={locating}>
          {locating ? "جارٍ تحديد الموقع..." : "استخدام موقعي الحالي"}
        </button>

        <div className="row">
          <label className="field">
            <span>خط العرض</span>
            <input
              type="number"
              step="any"
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: Number(e.target.value) })}
            />
          </label>
          <label className="field">
            <span>خط الطول</span>
            <input
              type="number"
              step="any"
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: Number(e.target.value) })}
            />
          </label>
        </div>
      </section>

      <section className="card">
        <label className="field">
          <span>طريقة الحساب</span>
          <select
            value={form.method}
            onChange={(e) => setForm({ ...form, method: e.target.value as CalculationMethodKey })}
          >
            {(Object.keys(CALCULATION_METHODS) as CalculationMethodKey[]).map((key) => (
              <option key={key} value={key}>
                {CALCULATION_METHODS[key].label}
              </option>
            ))}
          </select>
        </label>

        <div className="field">
          <span>المذهب في حساب العصر</span>
          <div className="chips">
            <button
              className={`chip ${form.madhab === "shafi" ? "chip-active" : ""}`}
              onClick={() => setForm({ ...form, madhab: "shafi" })}
            >
              الشافعي والمالكي والحنبلي
            </button>
            <button
              className={`chip ${form.madhab === "hanafi" ? "chip-active" : ""}`}
              onClick={() => setForm({ ...form, madhab: "hanafi" })}
            >
              الحنفي
            </button>
          </div>
        </div>
      </section>

      {error && <p className="error">{error}</p>}

      <div className="actions">
        <button className="btn btn-primary" onClick={save}>
          حفظ ومتابعة
        </button>
        {onCancel && (
          <button className="btn btn-ghost" onClick={onCancel}>
            رجوع
          </button>
        )}
      </div>
    </main>
  );
}

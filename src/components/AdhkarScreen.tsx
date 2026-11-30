import { useState } from "react";
import "../styles/adhkar-v2.css";
import { ADHKAR_GROUPS as BASE_GROUPS, Dhikr, DhikrGroupKey } from "../lib/adhkar";
import { DUA_GROUPS } from "../lib/duas";
import { suggestGroup } from "../lib/adhkarTime";
import { getSurah, hasQuranText } from "../lib/quran";
import { dayKey } from "../lib/schedule";
import {
  DhikrProgress,
  TasbihState,
  loadDhikr,
  loadSettings,
  loadTasbih,
  saveTasbih,
  setDhikrCount,
} from "../lib/storage";

const ADHKAR_GROUPS = [...BASE_GROUPS, ...DUA_GROUPS];

type View = "adhkar" | "tasbih";

/** نص الذكر: إما نص مباشر، أو آيات تُقرأ من quran.json */
function textOf(d: Dhikr): string {
  if (d.text) return d.text;
  if (!d.quran) return "";
  if (!hasQuranText) return "(يظهر النص بعد تحميل نص القرآن)";

  return d.quran
    .map((r) => {
      const surah = getSurah(r.surah);
      if (!surah) return "";
      return surah.ayahs
        .filter((a) => a.number >= r.from && a.number <= r.to)
        .map((a) => a.text)
        .join(" ");
    })
    .filter(Boolean)
    .join(" ");
}

function sourceOf(d: Dhikr): string {
  const parts: string[] = [];
  if (d.hisn) parts.push(`حصن المسلم رقم ${d.hisn}`);
  if (d.source) parts.push(d.source);
  return parts.join(" - ");
}

export default function AdhkarScreen() {
  const [view, setView] = useState<View>("adhkar");

  return (
    <main className="screen">
      <h1 className="title">الذكر</h1>

      <div className="chips">
        <button
          className={`chip ${view === "adhkar" ? "chip-active" : ""}`}
          onClick={() => setView("adhkar")}
        >
          الأذكار
        </button>
        <button
          className={`chip ${view === "tasbih" ? "chip-active" : ""}`}
          onClick={() => setView("tasbih")}
        >
          المسبحة الحرة
        </button>
      </div>

      {view === "adhkar" ? <AdhkarView /> : <TasbihView />}
    </main>
  );
}

/* ---------- الأذكار ---------- */

function AdhkarView() {
  const today = dayKey(new Date());
  const [groupKey, setGroupKey] = useState<DhikrGroupKey>(() =>
    suggestGroup(loadSettings()),
  );
  const [progress, setProgress] = useState<DhikrProgress>(() => loadDhikr());
  const [lastTapId, setLastTapId] = useState<string | null>(null);
  const [fontScale, setFontScale] = useState(1);
  const [showDetails, setShowDetails] = useState(false);

  const group = ADHKAR_GROUPS.find((g) => g.key === groupKey) ?? ADHKAR_GROUPS[0];
  const counts = progress[today] ?? {};
  const doneOf = (id: string) => counts[id] ?? 0;

  const current = group.items.find((d) => doneOf(d.id) < d.target);

  function write(id: string, count: number) {
    setProgress(setDhikrCount(today, id, count));
  }

  function tap() {
    if (!current) return;
    write(current.id, doneOf(current.id) + 1);
    setLastTapId(current.id);
    navigator.vibrate?.(15);
  }

  function undo() {
    if (!lastTapId) return;
    write(lastTapId, doneOf(lastTapId) - 1);
    setLastTapId(null);
  }

  function resetGroup() {
    group.items.forEach((d) => write(d.id, 0));
    setLastTapId(null);
  }

  function chooseGroup(key: DhikrGroupKey) {
    setGroupKey(key);
    setLastTapId(null);
    setShowDetails(false);
  }

  return (
    <>
      <div className="chips chips-scroll">
        {ADHKAR_GROUPS.map((g) => (
          <button
            key={g.key}
            className={`chip ${g.key === groupKey ? "chip-active" : ""}`}
            onClick={() => chooseGroup(g.key)}
          >
            {g.label}
          </button>
        ))}
      </div>

      {current ? (
        <section className="card dhikr-card-wrap">
          <button
            className="dhikr-card"
            onClick={tap}
            aria-label={`اضغط للعد. ${doneOf(current.id)} من ${current.target}`}
          >
            <p className="dhikr-text" style={{ fontSize: `${1.4 * fontScale}rem` }}>
              {textOf(current)}
            </p>
            <p className="muted">{sourceOf(current)}</p>
            <p className="dhikr-counter" dir="ltr" aria-live="polite">
              {doneOf(current.id)} / {current.target}
            </p>
            <p className="muted small">اضغط في أي مكان على البطاقة للعد</p>
          </button>

          <div className="row-inline">
            <button className="btn btn-ghost" onClick={() => setFontScale((s) => Math.max(0.8, s - 0.1))}>
              A-
            </button>
            <button className="btn btn-ghost" onClick={() => setFontScale((s) => Math.min(1.8, s + 0.1))}>
              A+
            </button>
            <button className="btn btn-ghost" onClick={() => setShowDetails(true)}>
              الحديث والفضل
            </button>
            <button className="btn btn-ghost" onClick={undo} disabled={!lastTapId}>
              تراجع عن آخر نقرة
            </button>
          </div>
        </section>
      ) : (
        <section className="card card-hero">
          <p className="next-name">أتممت هذه المجموعة ✓</p>
          <button className="btn btn-ghost" onClick={resetGroup}>
            إعادة المجموعة
          </button>
        </section>
      )}

      <section className="card">
        <p className="muted">تقدم المجموعة</p>
        <ol className="dhikr-list">
          {group.items.map((d, index) => {
            const done = doneOf(d.id);
            const complete = done >= d.target;
            return (
              <li key={d.id} className={complete ? "dhikr-done" : ""}>
                <span className="dhikr-name">
                  {index + 1}. {textOf(d)}
                </span>
                <span dir="ltr" className="dhikr-count">
                  {done}/{d.target}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      {showDetails && current && (
        <>
          <div className="sheet-backdrop" onClick={() => setShowDetails(false)} />
          <section className="sheet" role="dialog" aria-label="الحديث والفضل">
            <p className="sheet-ayah">{textOf(current)}</p>
            <p className="muted small">المصدر: {sourceOf(current)}</p>
            <h2 className="sheet-title">الفضل والتخريج</h2>
            <p className="sheet-body">
              {current.details ?? "لم يُضَف شرح الفضل والتخريج لهذا الذكر بعد، بعد التحقق من مصدره."}
            </p>
            <div className="row-inline">
              <button className="btn btn-ghost" onClick={() => setShowDetails(false)}>
                إغلاق
              </button>
            </div>
          </section>
        </>
      )}
    </>
  );
}

/* ---------- المسبحة الحرة ---------- */

const TARGET_OPTIONS = [33, 99, 100, 0];

function TasbihView() {
  const [state, setState] = useState<TasbihState>(() => loadTasbih());
  const [lastAction, setLastAction] = useState(false);

  function commit(next: TasbihState) {
    setState(next);
    saveTasbih(next);
  }

  function count() {
    commit({ ...state, count: state.count + 1 });
    setLastAction(true);
    navigator.vibrate?.(15);
  }

  function undo() {
    if (state.count === 0) return;
    commit({ ...state, count: state.count - 1 });
    setLastAction(false);
  }

  const reached = state.target > 0 && state.count >= state.target;

  return (
    <>
      <section className="card card-hero">
        <p className="muted">العدد الحالي</p>
        <p className="countdown" dir="ltr" aria-live="polite">
          {state.count}
        </p>
        {state.target > 0 && (
          <p className="muted">
            الهدف {state.target} {reached ? "✓ اكتمل" : ""}
          </p>
        )}
      </section>

      <button className="tasbih-button" onClick={count}>
        سبّح
      </button>

      <div className="row-inline">
        <button className="btn btn-ghost" onClick={undo} disabled={!lastAction || state.count === 0}>
          تراجع
        </button>
        <button className="btn btn-ghost" onClick={() => commit({ ...state, count: 0 })}>
          تصفير
        </button>
      </div>

      <section className="card">
        <p className="muted">الهدف</p>
        <div className="chips">
          {TARGET_OPTIONS.map((t) => (
            <button
              key={t}
              className={`chip ${state.target === t ? "chip-active" : ""}`}
              onClick={() => commit({ ...state, target: t })}
            >
              {t === 0 ? "بلا هدف" : t}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

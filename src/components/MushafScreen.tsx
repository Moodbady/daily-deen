import { useEffect, useRef, useState } from "react";
import {
  SURAHS,
  Surah,
  getSurah,
  hasQuranText,
  searchAyahs,
  toArabicDigits,
} from "../lib/quran";
import {
  Bookmark,
  loadBookmarks,
  loadReading,
  saveReading,
  toggleBookmark,
} from "../lib/readingStorage";

interface OpenTarget {
  surah: number;
  ayah?: number;
}

export default function MushafScreen() {
  const [target, setTarget] = useState<OpenTarget | null>(null);

  if (target) {
    return (
      <SurahReader
        key={target.surah}
        surahNumber={target.surah}
        startAyah={target.ayah}
        onBack={() => setTarget(null)}
        onNavigate={(n) => setTarget({ surah: n })}
      />
    );
  }

  return <SurahIndex onOpen={(surah, ayah) => setTarget({ surah, ayah })} />;
}

/* ---------- الفهرس والبحث ---------- */

function SurahIndex({ onOpen }: { onOpen: (surah: number, ayah?: number) => void }) {
  const [query, setQuery] = useState("");
  const saved = loadReading();

  if (!hasQuranText) {
    return (
      <main className="screen">
        <h1 className="title">المصحف</h1>
        <section className="card">
          <p className="muted">
            لم يُحمَّل نص القرآن بعد. شغّل سكربت البناء كما في التعليمات ثم أعد تشغيل التطبيق.
          </p>
        </section>
      </main>
    );
  }

  const results = query.trim() ? searchAyahs(query) : null;

  return (
    <main className="screen">
      <h1 className="title">المصحف</h1>

      <input
        className="search"
        type="search"
        placeholder="ابحث في الآيات"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {!query && saved && (
        <section className="card card-hero">
          <p className="muted">متابعة القراءة</p>
          <button className="btn btn-primary" onClick={() => onOpen(saved.surah, saved.ayah)}>
            {getSurah(saved.surah)?.name} - الآية {toArabicDigits(saved.ayah)}
          </button>
        </section>
      )}

      {results ? (
        <section className="card">
          <p className="muted">{results.length} نتيجة (حتى 50)</p>
          <ul className="list">
            {results.map((r) => (
              <li key={`${r.surah}-${r.ayah}`}>
                <button className="list-item search-hit" onClick={() => onOpen(r.surah, r.ayah)}>
                  <span className="muted small">
                    {r.surahName} - {toArabicDigits(r.ayah)}
                  </span>
                  <span className="hit-text">{r.text}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <ul className="list">
          {SURAHS.map((s) => (
            <li key={s.number}>
              <button className="list-item" onClick={() => onOpen(s.number)}>
                <span>
                  {toArabicDigits(s.number)}. {s.name}
                </span>
                <span className="muted small">{toArabicDigits(s.ayahs.length)} آية</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

/* ---------- القراءة ---------- */

function SurahReader({
  surahNumber,
  startAyah,
  onBack,
  onNavigate,
}: {
  surahNumber: number;
  startAyah?: number;
  onBack: () => void;
  onNavigate: (surah: number) => void;
}) {
  const surah = getSurah(surahNumber) as Surah;
  const containerRef = useRef<HTMLDivElement>(null);
  const pressTimer = useRef<number | undefined>(undefined);

  const [selected, setSelected] = useState<number | null>(null);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => loadBookmarks());
  const [tafsir, setTafsir] = useState<Record<string, string>>({});

  // تحميل التفسير من ملف اختياري في public/data/tafsir.json
  useEffect(() => {
    fetch("/data/tafsir.json")
      .then((r) => (r.ok ? r.json() : {}))
      .then((data: Record<string, string>) => setTafsir(data))
      .catch(() => setTafsir({}));
  }, []);

  // الذهاب إلى الآية المحفوظة عند فتح السورة
  useEffect(() => {
    if (startAyah) {
      document.querySelector(`[data-ayah="${startAyah}"]`)?.scrollIntoView({ block: "start" });
    }
  }, [startAyah]);

  // حفظ موضع التوقف تلقائياً بعد توقف التمرير
  useEffect(() => {
    let timer: number | undefined;

    function onScroll() {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const items = containerRef.current?.querySelectorAll<HTMLElement>("[data-ayah]");
        if (!items) return;
        for (const el of Array.from(items)) {
          if (el.getBoundingClientRect().bottom > 120) {
            saveReading({ surah: surahNumber, ayah: Number(el.dataset.ayah) });
            break;
          }
        }
      }, 400);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, [surahNumber]);

  function startPress(ayah: number) {
    window.clearTimeout(pressTimer.current);
    pressTimer.current = window.setTimeout(() => {
      setSelected(ayah);
      navigator.vibrate?.(20);
    }, 500);
  }

  function cancelPress() {
    window.clearTimeout(pressTimer.current);
  }

  function isBookmarked(ayah: number) {
    return bookmarks.some((b) => b.surah === surahNumber && b.ayah === ayah);
  }

  const selectedAyah = surah.ayahs.find((a) => a.number === selected);
  const tafsirKey = selected ? `${surahNumber}:${selected}` : "";

  return (
    <main className="screen reader" ref={containerRef}>
      <header className="header">
        <button className="btn btn-ghost" onClick={onBack}>
          ← الفهرس
        </button>
        <h1 className="title">سورة {surah.name}</h1>
      </header>

      <div className="row-inline">
        <button
          className="btn btn-ghost"
          onClick={() => onNavigate(surahNumber + 1)}
          disabled={surahNumber >= 114}
        >
          السورة التالية
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => onNavigate(surahNumber - 1)}
          disabled={surahNumber <= 1}
        >
          السورة السابقة
        </button>
      </div>

      <div className="verses">
        {surah.ayahs.map((a) => (
          <p
            key={a.number}
            data-ayah={a.number}
            className={`verse ${isBookmarked(a.number) ? "verse-marked" : ""}`}
            onPointerDown={() => startPress(a.number)}
            onPointerUp={cancelPress}
            onPointerLeave={cancelPress}
            onPointerCancel={cancelPress}
          >
            {a.text} <span className="verse-no">﴿{toArabicDigits(a.number)}﴾</span>
          </p>
        ))}
      </div>

      {selectedAyah && (
        <>
          <div className="sheet-backdrop" onClick={() => setSelected(null)} />
          <section className="sheet" role="dialog" aria-label="خيارات الآية">
            <p className="sheet-ayah">{selectedAyah.text}</p>
            <p className="muted small">
              {surah.name} - الآية {toArabicDigits(selectedAyah.number)}
            </p>

            <h2 className="sheet-title">التفسير الميسر</h2>
            <p className="sheet-body">
              {tafsir[tafsirKey] ?? "لا يتوفر التفسير بعد. يمكن إضافته لاحقاً في ملف public/data/tafsir.json."}
            </p>

            <div className="row-inline">
              <button
                className="btn btn-primary"
                onClick={() => {
                  setBookmarks(toggleBookmark(surahNumber, selectedAyah.number));
                }}
              >
                {isBookmarked(selectedAyah.number) ? "إزالة العلامة المرجعية" : "علامة مرجعية"}
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => {
                  saveReading({ surah: surahNumber, ayah: selectedAyah.number });
                  setSelected(null);
                }}
              >
                حفظ موضع القراءة هنا
              </button>
              <button className="btn btn-ghost" onClick={() => setSelected(null)}>
                إغلاق
              </button>
            </div>
          </section>
        </>
      )}
    </main>
  );
}

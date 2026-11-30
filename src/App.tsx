import { useState } from "react";
import AdhkarScreen from "./components/AdhkarScreen";
import HomeScreen from "./components/HomeScreen";
import MushafScreen from "./components/MushafScreen";
import SetupScreen from "./components/SetupScreen";
import type { PrayerSettings } from "./lib/prayerTimes";
import { loadSettings, saveSettings } from "./lib/storage";
import "./styles/screens.css";
import "./styles/extras.css";
import "./styles/mushaf.css";

type Tab = "home" | "adhkar" | "mushaf";

const TABS: { key: Tab; label: string }[] = [
  { key: "home", label: "الرئيسية" },
  { key: "adhkar", label: "الذكر" },
  { key: "mushaf", label: "المصحف" },
];

export default function App() {
  const [settings, setSettings] = useState<PrayerSettings | null>(() => loadSettings());
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<Tab>("home");

  function handleSave(next: PrayerSettings) {
    saveSettings(next);
    setSettings(next);
    setEditing(false);
  }

  if (!settings) {
    return <SetupScreen onSave={handleSave} />;
  }

  if (editing) {
    return (
      <SetupScreen
        initial={settings}
        onSave={handleSave}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <>
      {tab === "home" && (
        <HomeScreen settings={settings} onOpenSettings={() => setEditing(true)} />
      )}
      {tab === "adhkar" && <AdhkarScreen />}
      {tab === "mushaf" && <MushafScreen />}

      <nav className="bottom-nav" aria-label="التنقل الرئيسي">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`nav-item ${tab === t.key ? "nav-active" : ""}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </nav>
    </>
  );
}

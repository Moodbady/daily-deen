import { useState } from "react";
import AdhkarScreen from "./components/AdhkarScreen";
import HomeScreen from "./components/HomeScreen";
import SetupScreen from "./components/SetupScreen";
import type { PrayerSettings } from "./lib/prayerTimes";
import { loadSettings, saveSettings } from "./lib/storage";
import "./styles/screens.css";
import "./styles/extras.css";

type Tab = "home" | "adhkar";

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
      {tab === "home" ? (
        <HomeScreen settings={settings} onOpenSettings={() => setEditing(true)} />
      ) : (
        <AdhkarScreen />
      )}

      <nav className="bottom-nav" aria-label="التنقل الرئيسي">
        <button
          className={`nav-item ${tab === "home" ? "nav-active" : ""}`}
          onClick={() => setTab("home")}
        >
          الرئيسية
        </button>
        <button
          className={`nav-item ${tab === "adhkar" ? "nav-active" : ""}`}
          onClick={() => setTab("adhkar")}
        >
          الذكر
        </button>
      </nav>
    </>
  );
}

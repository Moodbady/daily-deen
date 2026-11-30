import { useState } from "react";
import HomeScreen from "./components/HomeScreen";
import SetupScreen from "./components/SetupScreen";
import type { PrayerSettings } from "./lib/prayerTimes";
import { loadSettings, saveSettings } from "./lib/storage";
import "./styles/screens.css";

export default function App() {
  const [settings, setSettings] = useState<PrayerSettings | null>(() => loadSettings());
  const [editing, setEditing] = useState(false);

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

  return <HomeScreen settings={settings} onOpenSettings={() => setEditing(true)} />;
}

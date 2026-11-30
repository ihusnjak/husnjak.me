import { useEffect, useState } from 'react';

type Pref = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'theme';
const SYNC_EVENT = 'themechange';
const OPTIONS: { value: Pref; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

function readPref(): Pref {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system';
  }
}

// Mirrors the inline script in BaseHead.astro, which sets the same state before first paint.
function applyPref(pref: Pref) {
  const dark =
    pref === 'dark' ||
    (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const root = document.documentElement;
  root.classList.toggle('dark', dark);
  root.dataset.theme = pref;
}

export default function ThemeToggle() {
  const [pref, setPref] = useState<Pref>('system');

  // Pick up the stored choice, and stay in sync with other instances and other tabs.
  useEffect(() => {
    const sync = () => setPref(readPref());
    sync();
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  // While following the system setting, react when the OS theme changes.
  useEffect(() => {
    if (pref !== 'system') return;
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyPref('system');
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [pref]);

  const choose = (next: Pref) => {
    try {
      if (next === 'system') localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked (private mode); the choice still applies to this page view.
    }
    applyPref(next);
    setPref(next);
    window.dispatchEvent(new Event(SYNC_EVENT));
  };

  return (
    <div role="group" aria-label="Colour theme" className="theme-group">
      {OPTIONS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          className="theme-btn"
          data-value={value}
          aria-pressed={pref === value}
          onClick={() => choose(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

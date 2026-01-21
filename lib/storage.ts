const storageKey = 'hq-settings';

export type StoredSettings = {
  enabledPanels: string[];
  lastRoom: number;
  timeline: number;
  prefer2d: boolean;
};

const defaultSettings: StoredSettings = {
  enabledPanels: [],
  lastRoom: 0,
  timeline: 0.5,
  prefer2d: false
};

export const loadSettings = (): StoredSettings => {
  if (typeof window === 'undefined') {
    return defaultSettings;
  }
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return defaultSettings;
    const parsed = JSON.parse(raw) as StoredSettings;
    return { ...defaultSettings, ...parsed };
  } catch {
    return defaultSettings;
  }
};

export const saveSettings = (settings: StoredSettings) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(storageKey, JSON.stringify(settings));
};

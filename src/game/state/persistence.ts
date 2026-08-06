/**
 * Save/Load persistence via localStorage.
 */
import type { RunState } from '../types';

const SAVE_KEY = 'balatro-web-save-v1';
const SETTINGS_KEY = 'balatro-web-settings';

export interface SaveData {
  version: 1;
  timestamp: number;
  state: RunState;
}

export function saveGame(state: RunState): boolean {
  try {
    const data: SaveData = {
      version: 1,
      timestamp: Date.now(),
      state,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function loadGame(): SaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SaveData;
    if (data.version !== 1) return null;
    return data;
  } catch {
    return null;
  }
}

export function hasSave(): boolean {
  return localStorage.getItem(SAVE_KEY) !== null;
}

export function deleteSave(): void {
  localStorage.removeItem(SAVE_KEY);
}

export interface Settings {
  crtEffect: boolean;
  screenShake: boolean;
  musicVolume: number;
  sfxVolume: number;
}

export const DEFAULT_SETTINGS: Settings = {
  crtEffect: true,
  screenShake: true,
  musicVolume: 0.5,
  sfxVolume: 0.7,
};

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch { /* ignore */ }
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

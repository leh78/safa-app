import {
  DHIKR_LIBRARY,
  DhikrItem,
  DhikrRoutine,
  RoutineStep,
  getDhikrById
} from '../data/dhikrLibrary';

export type BeadMaterial = 'beige' | 'ivory' | 'terracotta';
export type AppTheme = 'light' | 'oled';
export type DhikrHistory = Record<string, number>;

export interface PersistedState {
  count: number;
  dhikrId: string;
  target: number;
  theme: AppTheme;
  beadMaterial: BeadMaterial;
  soundEnabled: boolean;
  vibrateEnabled: boolean;
  history: DhikrHistory;
  activeRoutine: DhikrRoutine | null;
  routineIndex: number;
  customRoutines: DhikrRoutine[];
}

const STORAGE_KEYS = {
  count: 'tasbih_count',
  dhikrId: 'tasbih_dhikr_id',
  target: 'tasbih_target',
  theme: 'tasbih_theme',
  beadMaterial: 'tasbih_bead_material',
  sound: 'tasbih_sound',
  vibrate: 'tasbih_vibrate',
  history: 'tasbih_history',
  activeRoutine: 'tasbih_active_routine',
  routineIndex: 'tasbih_routine_index',
  customRoutines: 'tasbih_custom_routines'
} as const;

const writeCache = new Map<string, string>();

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function safeGetItem(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const val = window.localStorage.getItem(key);
    if (val !== null) {
      writeCache.set(key, val);
    }
    return val;
  } catch {
    return null;
  }
}

function safeSetItemIfChanged(key: string, value: string): void {
  if (writeCache.get(key) === value) return;
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, value);
    writeCache.set(key, value);
  } catch {
    // Ignore storage quota or private mode errors
  }
}

function safeParseJSON<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export const storage = {
  getCount(): number {
    const saved = safeGetItem(STORAGE_KEYS.count);
    const parsed = saved !== null ? parseInt(saved, 10) : 0;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  },

  getActiveRoutine(): DhikrRoutine | null {
    const parsed = safeParseJSON<DhikrRoutine | null>(
      safeGetItem(STORAGE_KEYS.activeRoutine),
      null
    );
    if (parsed && Array.isArray(parsed.steps) && parsed.steps.length > 0) {
      return parsed;
    }
    return null;
  },

  getRoutineIndex(): number {
    const routine = this.getActiveRoutine();
    const saved = safeGetItem(STORAGE_KEYS.routineIndex);
    const parsed = saved !== null ? parseInt(saved, 10) : 0;
    if (!Number.isFinite(parsed) || parsed < 0) return 0;
    if (routine && parsed >= routine.steps.length) return 0;
    return parsed;
  },

  getActiveRoutineStep(): RoutineStep | null {
    const routine = this.getActiveRoutine();
    if (!routine) return null;
    const idx = this.getRoutineIndex();
    return routine.steps[idx] || routine.steps[0] || null;
  },

  getCustomRoutines(): DhikrRoutine[] {
    const parsed = safeParseJSON<DhikrRoutine[]>(safeGetItem(STORAGE_KEYS.customRoutines), []);
    return Array.isArray(parsed) ? parsed : [];
  },

  getInitialDhikr(): DhikrItem {
    const activeStep = this.getActiveRoutineStep();
    if (activeStep) {
      const found = getDhikrById(activeStep.dhikrId);
      if (found) return found;
    }
    const savedId = safeGetItem(STORAGE_KEYS.dhikrId);
    if (savedId) {
      const found = getDhikrById(savedId);
      if (found) return found;
    }
    return DHIKR_LIBRARY[0];
  },

  getInitialTarget(): number {
    const activeStep = this.getActiveRoutineStep();
    if (activeStep) {
      return activeStep.target;
    }
    const saved = safeGetItem(STORAGE_KEYS.target);
    if (saved !== null) {
      const parsed = parseInt(saved, 10);
      if (Number.isFinite(parsed) && parsed >= 0) return parsed;
    }
    return 33;
  },

  getBeadMaterial(): BeadMaterial {
    const saved = safeGetItem(STORAGE_KEYS.beadMaterial);
    if (saved === 'beige' || saved === 'ivory' || saved === 'terracotta') {
      return saved;
    }
    return 'beige';
  },

  getTheme(): AppTheme {
    const saved = safeGetItem(STORAGE_KEYS.theme);
    return saved === 'oled' ? 'oled' : 'light';
  },

  getSoundEnabled(): boolean {
    const raw = safeGetItem(STORAGE_KEYS.sound);
    return raw !== null ? Boolean(safeParseJSON(raw, false)) : false;
  },

  getVibrateEnabled(): boolean {
    const raw = safeGetItem(STORAGE_KEYS.vibrate);
    return raw !== null ? Boolean(safeParseJSON(raw, true)) : true;
  },

  getHistory(): DhikrHistory {
    const parsed = safeParseJSON<DhikrHistory>(safeGetItem(STORAGE_KEYS.history), {});
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  },

  saveAll(state: PersistedState): void {
    safeSetItemIfChanged(STORAGE_KEYS.count, String(state.count));
    safeSetItemIfChanged(STORAGE_KEYS.dhikrId, state.dhikrId);
    safeSetItemIfChanged(STORAGE_KEYS.target, String(state.target));
    safeSetItemIfChanged(STORAGE_KEYS.theme, state.theme);
    safeSetItemIfChanged(STORAGE_KEYS.beadMaterial, state.beadMaterial);
    safeSetItemIfChanged(STORAGE_KEYS.sound, JSON.stringify(state.soundEnabled));
    safeSetItemIfChanged(STORAGE_KEYS.vibrate, JSON.stringify(state.vibrateEnabled));
    safeSetItemIfChanged(STORAGE_KEYS.history, JSON.stringify(state.history));
    safeSetItemIfChanged(STORAGE_KEYS.activeRoutine, JSON.stringify(state.activeRoutine));
    safeSetItemIfChanged(STORAGE_KEYS.routineIndex, String(state.routineIndex));
    safeSetItemIfChanged(STORAGE_KEYS.customRoutines, JSON.stringify(state.customRoutines));
  }
};

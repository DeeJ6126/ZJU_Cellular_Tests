import type {
  ExportBundle,
  MistakeRecord,
  PracticeSession,
  QuestionStat,
  ThemeMode,
  UserPreferences,
} from '../types'

const KEYS = {
  session: 'zju-cellular-session-v1',
  mistakes: 'zju-cellular-mistakes-v1',
  bookmarks: 'zju-cellular-bookmarks-v1',
  notes: 'zju-cellular-notes-v1',
  stats: 'zju-cellular-stats-v1',
  termFamiliar: 'zju-cellular-terms-familiar-v1',
  prefs: 'zju-cellular-prefs-v1',
  theme: 'zju-cellular-theme',
} as const

export function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') {
    return 'light'
  }
  const saved = window.localStorage.getItem(KEYS.theme)
  if (saved === 'light' || saved === 'dark') {
    return saved
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(theme: ThemeMode): void {
  if (typeof document === 'undefined') {
    return
  }
  document.documentElement.setAttribute('data-theme', theme)
  try {
    window.localStorage.setItem(KEYS.theme, theme)
  } catch {
    // Ignore storage quota errors
  }
}

export function readStorage<T>(key: keyof typeof KEYS, fallback: T): T {
  if (typeof window === 'undefined') {
    return fallback
  }
  try {
    const raw = window.localStorage.getItem(KEYS[key])
    if (!raw) {
      return fallback
    }
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeStorage(key: keyof typeof KEYS, value: unknown): void {
  if (typeof window === 'undefined') {
    return
  }
  try {
    if (value === null || value === undefined) {
      window.localStorage.removeItem(KEYS[key])
      return
    }
    window.localStorage.setItem(KEYS[key], JSON.stringify(value))
  } catch {
    // Ignore storage quota errors
  }
}

export function defaultPreferences(): UserPreferences {
  return {
    theme: getInitialTheme(),
    shuffleOptions: false,
    defaultOrder: 'shuffle',
    showShortcutHints: true,
  }
}

export function buildExportBundle(data: {
  mistakes: MistakeRecord[]
  bookmarks: string[]
  notes: Record<string, string>
  stats: Record<string, QuestionStat>
  termFamiliarIds: string[]
  preferences: UserPreferences
}): ExportBundle {
  return {
    version: 1,
    app: 'ZJU_Cellular_Tests',
    exportedAt: new Date().toISOString(),
    ...data,
  }
}

export function parseImportBundle(rawText: string): ExportBundle {
  const parsed = JSON.parse(rawText) as Partial<ExportBundle>
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('JSON 格式无效')
  }
  return {
    version: 1,
    app: 'ZJU_Cellular_Tests',
    exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
    mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
    bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
    notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
    stats: parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {},
    termFamiliarIds: Array.isArray(parsed.termFamiliarIds) ? parsed.termFamiliarIds : [],
    preferences: parsed.preferences
      ? { ...defaultPreferences(), ...parsed.preferences }
      : defaultPreferences(),
  }
}

export function sanitizeSession(
  session: PracticeSession | null,
  validIds: Set<string>,
): PracticeSession | null {
  if (!session || !Array.isArray(session.questionOrder)) {
    return null
  }
  const order = session.questionOrder.filter((id) => validIds.has(id))
  if (!order.length) {
    return null
  }
  return {
    ...session,
    questionOrder: order,
    currentIndex: Math.min(Math.max(session.currentIndex ?? 0, 0), order.length - 1),
    answers: session.answers ?? {},
    draftSelections: session.draftSelections ?? {},
    essayDrafts: session.essayDrafts ?? {},
    optionOrders: session.optionOrders ?? {},
    elapsedSec: typeof session.elapsedSec === 'number' ? session.elapsedSec : 0,
  }
}

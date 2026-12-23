export type OptionKey = 'A' | 'B' | 'C' | 'D'
export type QuestionType = 'single' | 'multiple' | 'true-false' | 'essay'

export interface QuestionOption {
  key: OptionKey
  text: string
}

export interface QuestionExplanation {
  summary: string
  options: Partial<Record<OptionKey, string>>
}

export interface SourceReference {
  textbook: string
  topic: string
  notes?: string
}

export interface Question {
  id: string
  originalNumber: number
  chapterId: number
  chapterTitle: string
  type: QuestionType
  prompt: string
  examYears: string[]
  isHighFreq: boolean
  isAdapted: boolean
  adaptNote?: string
  options?: QuestionOption[]
  answerKeys?: OptionKey[]
  explanation?: QuestionExplanation
  referenceAnswer?: string
  source?: SourceReference
}

export interface ChapterMeta {
  id: number
  title: string
  shortTitle: string
  questionCount: number
  objectiveCount: number
  essayCount: number
  termCount: number
}

export interface QuestionBank {
  generatedAt: string
  courseTitle: string
  totalQuestions: number
  objectiveCount: number
  singleCount: number
  multipleCount: number
  trueFalseCount: number
  essayCount: number
  chapters: ChapterMeta[]
  questions: Question[]
}

export interface TermEntry {
  id: string
  number: number
  term: string
  chapterId: number
  chapterTitle: string
  examYears: string[]
  isHighFreq: boolean
  definition: string
  source?: SourceReference
}

export interface TermsBank {
  generatedAt: string
  title: string
  description: string
  totalTerms: number
  highFreqCount: number
  items: TermEntry[]
}

export type SessionMode = 'practice' | 'mistakes' | 'bookmarks' | 'exam'
export type TypeFilter = 'all' | 'objective' | 'single' | 'multiple' | 'true-false' | 'essay'
export type StatusFilter = 'all' | 'unanswered' | 'mistakes' | 'bookmarked'
export type OrderMode = 'shuffle' | 'sequential'

export interface PracticeConfig {
  chapterIds: number[]
  typeFilter: TypeFilter
  statusFilter: StatusFilter
  order: OrderMode
  shuffleOptions: boolean
  highFreqOnly?: boolean
  limit?: number
  timeLimitSec?: number
}

export interface SessionAnswer {
  questionId: string
  selectedKeys: OptionKey[]
  isUnknown: boolean
  isCorrect: boolean
  selfJudged?: boolean
  draftText?: string
  answeredAt: string
}

export interface PracticeSession {
  id: string
  mode: SessionMode
  title: string
  selectedChapterIds: number[]
  questionOrder: string[]
  optionOrders: Record<string, OptionKey[]>
  currentIndex: number
  answers: Record<string, SessionAnswer>
  draftSelections: Record<string, OptionKey[]>
  essayDrafts: Record<string, string>
  startedAt: string
  submittedAt?: string
  timeLimitSec?: number
  elapsedSec: number
}

export interface MistakeRecord {
  questionId: string
  chapterId: number
  questionType: QuestionType
  lastSelectedKeys: OptionKey[]
  wasUnknown: boolean
  wrongCount: number
  lastAnsweredAt: string
}

export interface QuestionStat {
  attempts: number
  correct: number
  lastAnsweredAt: string
  lastCorrect: boolean
}

export type ThemeMode = 'light' | 'dark'

export interface UserPreferences {
  theme: ThemeMode
  shuffleOptions: boolean
  defaultOrder: OrderMode
  showShortcutHints: boolean
}

export interface ExportBundle {
  version: 1
  app: 'ZJU_Cellular_Tests'
  exportedAt: string
  mistakes: MistakeRecord[]
  bookmarks: string[]
  notes: Record<string, string>
  stats: Record<string, QuestionStat>
  termFamiliarIds: string[]
  preferences: UserPreferences
}

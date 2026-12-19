import type {
  MistakeRecord,
  OptionKey,
  PracticeConfig,
  PracticeSession,
  Question,
  QuestionBank,
  QuestionOption,
  QuestionStat,
  QuestionType,
  SessionAnswer,
  SessionMode,
} from '../types'

const BASE_OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D']

export function isObjectiveQuestion(q: Question): boolean {
  return q.type === 'single' || q.type === 'multiple' || q.type === 'true-false'
}

export function getQuestionTypeLabel(type: QuestionType): string {
  switch (type) {
    case 'single':
      return '单选'
    case 'multiple':
      return '多选'
    case 'true-false':
      return '判断'
    case 'essay':
      return '简答大题'
  }
}

export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = result[i]
    result[i] = result[j]
    result[j] = tmp
  }
  return result
}

export function sortOptionKeys(keys: readonly OptionKey[]): OptionKey[] {
  const unique = Array.from(new Set(keys))
  return unique.sort((a, b) => BASE_OPTION_KEYS.indexOf(a) - BASE_OPTION_KEYS.indexOf(b))
}

export function isAnswerExactMatch(
  selectedKeys: readonly OptionKey[],
  answerKeys: readonly OptionKey[],
): boolean {
  const a = sortOptionKeys(selectedKeys)
  const b = sortOptionKeys(answerKeys)
  if (a.length !== b.length) {
    return false
  }
  return a.every((key, idx) => key === b[idx])
}

export type OptionJudgment = 'idle' | 'selected' | 'correct' | 'missed' | 'wrong' | 'muted'

export function getOptionJudgment(
  optionKey: OptionKey,
  answerKeys: readonly OptionKey[],
  selectedKeys: readonly OptionKey[],
  isRevealed: boolean,
  isUnknown = false,
): OptionJudgment {
  const isPicked = selectedKeys.includes(optionKey)
  if (!isRevealed) {
    return isPicked ? 'selected' : 'idle'
  }
  const isCorrectKey = answerKeys.includes(optionKey)
  if (isUnknown) {
    return isCorrectKey ? 'missed' : 'muted'
  }
  if (isCorrectKey && isPicked) {
    return 'correct'
  }
  if (isCorrectKey && !isPicked) {
    return 'missed'
  }
  if (!isCorrectKey && isPicked) {
    return 'wrong'
  }
  return 'muted'
}

export function getOrderedOptions(
  question: Question,
  optionOrder?: OptionKey[],
): QuestionOption[] {
  const opts = question.options ?? []
  if (question.type === 'true-false' || !optionOrder || optionOrder.length !== opts.length) {
    return opts
  }
  const map = new Map(opts.map((opt) => [opt.key, opt]))
  const ordered = optionOrder
    .map((key) => map.get(key))
    .filter((opt): opt is QuestionOption => Boolean(opt))
  return ordered.length === opts.length ? ordered : opts
}

export function buildQuestionPool(
  bank: QuestionBank,
  config: PracticeConfig,
  stats: Record<string, QuestionStat>,
  mistakes: MistakeRecord[],
  bookmarks: string[],
): Question[] {
  const chapterSet = new Set(config.chapterIds)
  const mistakeSet = new Set(mistakes.map((m) => m.questionId))
  const bookmarkSet = new Set(bookmarks)

  return bank.questions.filter((q) => {
    if (chapterSet.size > 0 && !chapterSet.has(q.chapterId)) {
      return false
    }
    if (config.typeFilter === 'objective') {
      if (!isObjectiveQuestion(q)) {
        return false
      }
    } else if (config.typeFilter !== 'all' && q.type !== config.typeFilter) {
      return false
    }
    if (config.highFreqOnly && !q.isHighFreq) {
      return false
    }
    if (config.statusFilter === 'unanswered' && stats[q.id]?.attempts) {
      return false
    }
    if (config.statusFilter === 'mistakes' && !mistakeSet.has(q.id)) {
      return false
    }
    if (config.statusFilter === 'bookmarked' && !bookmarkSet.has(q.id)) {
      return false
    }
    return true
  })
}

export function createPracticeSession(params: {
  mode: SessionMode
  title: string
  questions: Question[]
  selectedChapterIds: number[]
  order: 'shuffle' | 'sequential'
  shuffleOptions: boolean
  limit?: number
  timeLimitSec?: number
  rng?: () => number
}): PracticeSession | null {
  const {
    mode,
    title,
    questions,
    selectedChapterIds,
    order,
    shuffleOptions,
    limit,
    timeLimitSec,
    rng = Math.random,
  } = params

  if (!questions.length) {
    return null
  }

  let ordered =
    order === 'shuffle'
      ? shuffleArray(questions, rng)
      : [...questions].sort((a, b) => {
          if (a.type !== b.type) {
            const rank: Record<QuestionType, number> = {
              single: 1,
              multiple: 2,
              'true-false': 3,
              essay: 4,
            }
            return rank[a.type] - rank[b.type]
          }
          return a.originalNumber - b.originalNumber
        })

  if (limit && limit > 0 && limit < ordered.length) {
    ordered = ordered.slice(0, limit)
  }

  const optionOrders: Record<string, OptionKey[]> = {}
  for (const q of ordered) {
    const opts = q.options ?? []
    if (!opts.length) {
      continue
    }
    const keys = opts.map((opt) => opt.key)
    optionOrders[q.id] =
      shuffleOptions && q.type !== 'true-false' ? shuffleArray(keys, rng) : keys
  }

  return {
    id: `sess-${Date.now()}-${Math.floor(rng() * 10000)}`,
    mode,
    title,
    selectedChapterIds,
    questionOrder: ordered.map((q) => q.id),
    optionOrders,
    currentIndex: 0,
    answers: {},
    draftSelections: {},
    essayDrafts: {},
    startedAt: new Date().toISOString(),
    timeLimitSec,
    elapsedSec: 0,
  }
}

export interface SessionSummary {
  total: number
  answered: number
  correct: number
  incorrect: number
  unanswered: number
  accuracy: number
  objectiveTotal: number
  essayTotal: number
}

export function computeSessionSummary(
  session: PracticeSession,
  questionMap: Record<string, Question>,
): SessionSummary {
  const total = session.questionOrder.length
  let answered = 0
  let correct = 0
  let objectiveTotal = 0
  let essayTotal = 0

  for (const qid of session.questionOrder) {
    const q = questionMap[qid]
    if (!q) {
      continue
    }
    if (q.type === 'essay') {
      essayTotal += 1
    } else {
      objectiveTotal += 1
    }
    const ans = session.answers[qid]
    if (ans) {
      answered += 1
      if (ans.isCorrect) {
        correct += 1
      }
    }
  }

  const incorrect = answered - correct
  const unanswered = total - answered
  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0

  return {
    total,
    answered,
    correct,
    incorrect,
    unanswered,
    accuracy,
    objectiveTotal,
    essayTotal,
  }
}

export function gradeExamSession(
  session: PracticeSession,
  questionMap: Record<string, Question>,
): PracticeSession {
  const now = new Date().toISOString()
  const answers: Record<string, SessionAnswer> = {}

  for (const qid of session.questionOrder) {
    const q = questionMap[qid]
    if (!q || !isObjectiveQuestion(q)) {
      continue
    }
    const picked = sortOptionKeys(session.draftSelections[qid] ?? [])
    const isUnknown = picked.length === 0
    const isCorrect = !isUnknown && isAnswerExactMatch(picked, q.answerKeys ?? [])
    answers[qid] = {
      questionId: qid,
      selectedKeys: picked,
      isUnknown,
      isCorrect,
      answeredAt: now,
    }
  }

  return {
    ...session,
    answers,
    submittedAt: now,
  }
}

export function formatDuration(totalSec: number): string {
  const clamped = Math.max(0, Math.floor(totalSec))
  const mins = Math.floor(clamped / 60)
  const secs = clamped % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function formatOptionLabel(question: Question, key: OptionKey): string {
  if (question.type === 'true-false') {
    return key === 'A' ? '正确' : '错误'
  }
  return key
}

import { describe, expect, it } from 'vitest'
import {
  buildQuestionPool,
  computeSessionSummary,
  createPracticeSession,
  getOptionJudgment,
  gradeExamSession,
  isAnswerExactMatch,
} from './quizEngine'
import type { Question, QuestionBank } from '../types'

const SAMPLE_QUESTIONS: Question[] = [
  {
    id: 'obj-001',
    originalNumber: 1,
    chapterId: 3,
    chapterTitle: '生物膜、跨膜运输与细胞连接',
    type: 'single',
    prompt: '测试单选题',
    examYears: ['24-25'],
    isHighFreq: false,
    isAdapted: true,
    options: [
      { key: 'A', text: '选项A' },
      { key: 'B', text: '选项B' },
      { key: 'C', text: '选项C' },
      { key: 'D', text: '选项D' },
    ],
    answerKeys: ['B'],
    explanation: { summary: '解析', options: { A: 'a', B: 'b', C: 'c', D: 'd' } },
  },
  {
    id: 'obj-002',
    originalNumber: 2,
    chapterId: 8,
    chapterTitle: '信号转导与代谢调节',
    type: 'multiple',
    prompt: '测试多选题',
    examYears: ['18-19', '25-26'],
    isHighFreq: true,
    isAdapted: true,
    options: [
      { key: 'A', text: 'IP3' },
      { key: 'B', text: 'DAG' },
      { key: 'C', text: 'cAMP' },
      { key: 'D', text: 'cGMP' },
    ],
    answerKeys: ['A', 'B'],
    explanation: { summary: '双信使', options: { A: '对', B: '对', C: '错', D: '错' } },
  },
  {
    id: 'obj-048',
    originalNumber: 48,
    chapterId: 3,
    chapterTitle: '生物膜、跨膜运输与细胞连接',
    type: 'true-false',
    prompt: '主动运输是 ATP 直接供能的',
    examYears: ['17-18'],
    isHighFreq: false,
    isAdapted: false,
    options: [
      { key: 'A', text: '正确' },
      { key: 'B', text: '错误' },
    ],
    answerKeys: ['B'],
    explanation: { summary: '还含协同运输与光驱动泵', options: { A: '错', B: '对' } },
  },
  {
    id: 'essay-001',
    originalNumber: 1,
    chapterId: 10,
    chapterTitle: '分化、癌变、衰老、死亡与干细胞',
    type: 'essay',
    prompt: '内源性线粒体凋亡途径',
    examYears: ['22-23', '23-24'],
    isHighFreq: true,
    isAdapted: false,
    referenceAnswer: '- **核心要点**：Cyt c 释放与 Apaf-1 形成凋亡小体。',
  },
]

const SAMPLE_BANK: QuestionBank = {
  generatedAt: '2026-12-19T00:00:00Z',
  courseTitle: '细胞生物学及实验（甲）',
  totalQuestions: 4,
  objectiveCount: 3,
  singleCount: 1,
  multipleCount: 1,
  trueFalseCount: 1,
  essayCount: 1,
  chapters: [
    { id: 3, title: '生物膜、跨膜运输与细胞连接', shortTitle: '膜', questionCount: 2, objectiveCount: 2, essayCount: 0, termCount: 0 },
    { id: 8, title: '信号转导与代谢调节', shortTitle: '信号', questionCount: 1, objectiveCount: 1, essayCount: 0, termCount: 0 },
    { id: 10, title: '分化、癌变、衰老、死亡与干细胞', shortTitle: '死亡', questionCount: 1, objectiveCount: 0, essayCount: 1, termCount: 0 },
  ],
  questions: SAMPLE_QUESTIONS,
}

describe('quizEngine', () => {
  it('matches exact answers regardless of order', () => {
    expect(isAnswerExactMatch(['B', 'A'], ['A', 'B'])).toBe(true)
    expect(isAnswerExactMatch(['A'], ['A', 'B'])).toBe(false)
  })

  it('computes unified option judgments', () => {
    expect(getOptionJudgment('B', ['B'], ['B'], true)).toBe('correct')
    expect(getOptionJudgment('B', ['B'], ['A'], true)).toBe('missed')
    expect(getOptionJudgment('A', ['B'], ['A'], true)).toBe('wrong')
    expect(getOptionJudgment('C', ['B'], ['A'], true)).toBe('muted')
  })

  it('filters objective vs essay and highFreqOnly correctly', () => {
    const objOnly = buildQuestionPool(
      SAMPLE_BANK,
      { chapterIds: [3, 8, 10], typeFilter: 'objective', statusFilter: 'all', order: 'sequential', shuffleOptions: false },
      {},
      [],
      [],
    )
    expect(objOnly).toHaveLength(3)

    const hfOnly = buildQuestionPool(
      SAMPLE_BANK,
      { chapterIds: [3, 8, 10], typeFilter: 'all', statusFilter: 'all', order: 'sequential', shuffleOptions: false, highFreqOnly: true },
      {},
      [],
      [],
    )
    expect(hfOnly.map((q) => q.id)).toEqual(['obj-002', 'essay-001'])
  })

  it('grades timed exam sessions over objective questions', () => {
    const objs = SAMPLE_QUESTIONS.filter((q) => q.type !== 'essay')
    const session = createPracticeSession({
      mode: 'exam',
      title: '模拟考',
      questions: objs,
      selectedChapterIds: [3, 8],
      order: 'sequential',
      shuffleOptions: false,
      timeLimitSec: 600,
    })!
    session.draftSelections['obj-001'] = ['B']
    session.draftSelections['obj-002'] = ['A']
    session.draftSelections['obj-048'] = ['B']

    const qMap = Object.fromEntries(SAMPLE_QUESTIONS.map((q) => [q.id, q]))
    const graded = gradeExamSession(session, qMap)
    const summary = computeSessionSummary(graded, qMap)
    expect(summary.correct).toBe(2)
    expect(summary.incorrect).toBe(1)
    expect(summary.accuracy).toBe(67)
  })
})

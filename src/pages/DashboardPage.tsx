import {
  AlertCircle,
  BookMarked,
  Check,
  ChevronRight,
  Clock,
  FileText,
  Play,
  RotateCw,
  Star,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuiz } from '../context/QuizContext'
import { shouldIgnoreGlobalKey } from '../lib/keyboard'
import { buildQuestionPool } from '../lib/quizEngine'
import type { OrderMode, StatusFilter, TypeFilter } from '../types'

export function DashboardPage() {
  const {
    questionBank,
    termsBank,
    session,
    mistakes,
    bookmarks,
    notes,
    stats,
    termFamiliarIds,
    preferences,
    updatePreferences,
    startConfiguredPractice,
    startMockExam,
    startMistakesPractice,
  } = useQuiz()
  const navigate = useNavigate()

  const allChapterIds = useMemo(
    () => questionBank.chapters.map((c) => c.id),
    [questionBank.chapters],
  )

  const [selectedChapters, setSelectedChapters] = useState<number[]>(allChapterIds)
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [highFreqOnly, setHighFreqOnly] = useState(false)
  const [order, setOrder] = useState<OrderMode>(preferences.defaultOrder)
  const [focusedRow, setFocusedRow] = useState(0)

  const selectedSet = useMemo(() => new Set(selectedChapters), [selectedChapters])

  const previewPool = useMemo(
    () =>
      buildQuestionPool(
        questionBank,
        {
          chapterIds: selectedChapters,
          typeFilter,
          statusFilter,
          order,
          shuffleOptions: preferences.shuffleOptions,
          highFreqOnly,
        },
        stats,
        mistakes,
        bookmarks,
      ),
    [
      questionBank,
      selectedChapters,
      typeFilter,
      statusFilter,
      order,
      preferences.shuffleOptions,
      highFreqOnly,
      stats,
      mistakes,
      bookmarks,
    ],
  )

  const overallMetrics = useMemo(() => {
    let practiced = 0
    let totalAttempts = 0
    let totalCorrect = 0
    for (const q of questionBank.questions) {
      const st = stats[q.id]
      if (st && st.attempts > 0) {
        practiced += 1
        totalAttempts += st.attempts
        totalCorrect += st.correct
      }
    }
    const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0
    return { practiced, accuracy }
  }, [questionBank.questions, stats])

  const chapterProgress = useMemo(() => {
    const map: Record<number, { done: number; mistakes: number }> = {}
    const mistakeSet = new Set(mistakes.map((m) => m.questionId))
    for (const c of questionBank.chapters) {
      map[c.id] = { done: 0, mistakes: 0 }
    }
    for (const q of questionBank.questions) {
      const entry = map[q.chapterId]
      if (!entry) {
        continue
      }
      if (stats[q.id]?.attempts) {
        entry.done += 1
      }
      if (mistakeSet.has(q.id)) {
        entry.mistakes += 1
      }
    }
    return map
  }, [questionBank, stats, mistakes])

  function toggleChapter(chapterId: number) {
    setSelectedChapters((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId].sort((a, b) => a - b),
    )
  }

  function handleStartSelected() {
    if (!selectedChapters.length || !previewPool.length) {
      return
    }
    const next = startConfiguredPractice({
      chapterIds: selectedChapters,
      typeFilter,
      statusFilter,
      order,
      shuffleOptions: preferences.shuffleOptions,
      highFreqOnly,
    })
    if (next) {
      navigate('/practice')
    }
  }

  function handleQuickStartObjectives() {
    const next = startConfiguredPractice(
      {
        chapterIds: allChapterIds,
        typeFilter: 'objective',
        statusFilter: 'all',
        order: 'shuffle',
        shuffleOptions: preferences.shuffleOptions,
      },
      '客观题全库乱序',
    )
    if (next) {
      navigate('/practice')
    }
  }

  function handleQuickStartEssays() {
    const next = startConfiguredPractice(
      {
        chapterIds: allChapterIds,
        typeFilter: 'essay',
        statusFilter: 'all',
        order: 'sequential',
        shuffleOptions: false,
      },
      '简答大题顺序冲刺',
    )
    if (next) {
      navigate('/practice')
    }
  }

  function handleQuickMistakes() {
    const next = startMistakesPractice()
    if (next) {
      navigate('/practice')
    }
  }

  function handleStartExamPreset(limit: number, minutes: number, title: string) {
    const next = startMockExam({
      limit,
      timeLimitSec: minutes * 60,
      title,
    })
    if (next) {
      navigate('/practice')
    }
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (shouldIgnoreGlobalKey(event)) {
        return
      }
      const maxIdx = questionBank.chapters.length - 1
      if (event.key === 'ArrowDown' || event.key === 'j' || event.key === 's') {
        event.preventDefault()
        setFocusedRow((i) => Math.min(i + 1, maxIdx))
      } else if (event.key === 'ArrowUp' || event.key === 'k' || event.key === 'w') {
        event.preventDefault()
        setFocusedRow((i) => Math.max(i - 1, 0))
      } else if (event.key === ' ') {
        event.preventDefault()
        const ch = questionBank.chapters[focusedRow]
        if (ch) {
          toggleChapter(ch.id)
        }
      } else if (event.key === 'Enter') {
        event.preventDefault()
        handleStartSelected()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  return (
    <div className="stack-lg">
      <section className="dashboard-header">
        <div className="dashboard-title">
          <h1>细胞生物学及实验 · 期末刷题台</h1>
          <p>
            收录 {questionBank.objectiveCount} 道客观题（{questionBank.singleCount} 单选 +{' '}
            {questionBank.multipleCount} 多选 + {questionBank.trueFalseCount} 判断）、
            {questionBank.essayCount} 道简答大题与 {termsBank.totalTerms}{' '}
            条名词解释，按课程 10 大模块整理。
          </p>
        </div>

        <div className="quick-actions">
          {session ? (
            <button
              className="btn btn-primary"
              onClick={() => navigate('/practice')}
              type="button"
            >
              <Play size={14} />
              <span>
                继续练习（{session.currentIndex + 1}/{session.questionOrder.length}）
              </span>
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={handleQuickStartObjectives}
              type="button"
            >
              <Play size={14} />
              <span>开刷客观题</span>
            </button>
          )}

          <button className="btn btn-secondary" onClick={handleQuickStartEssays} type="button">
            <FileText size={14} />
            <span>刷简答大题</span>
          </button>

          <button className="btn btn-secondary" onClick={() => navigate('/terms')} type="button">
            <BookMarked size={14} />
            <span>背名词解释</span>
          </button>

          {mistakes.length > 0 ? (
            <button className="btn btn-secondary" onClick={handleQuickMistakes} type="button">
              <AlertCircle size={14} />
              <span>重练错题（{mistakes.length}）</span>
            </button>
          ) : null}
        </div>
      </section>

      <section className="metrics-strip">
        <div className="surface metric-tile">
          <div className="metric-head">
            <span>刷题进度（客观 + 大题）</span>
            <span className="mono">
              {questionBank.totalQuestions > 0
                ? Math.round((overallMetrics.practiced / questionBank.totalQuestions) * 100)
                : 0}
              %
            </span>
          </div>
          <div className="metric-value mono">
            {overallMetrics.practiced} / {questionBank.totalQuestions}
          </div>
          <div className="metric-sub">
            累计正确率 <strong className="mono">{overallMetrics.accuracy}%</strong>
          </div>
        </div>

        <div className="surface metric-tile">
          <div className="metric-head">
            <span>错题本</span>
            <AlertCircle size={14} />
          </div>
          <div className="metric-value mono">{mistakes.length}</div>
          <div className="metric-sub">客观答错与大题自评未掌握收录</div>
        </div>

        <div className="surface metric-tile">
          <div className="metric-head">
            <span>收藏与笔记</span>
            <Star size={14} />
          </div>
          <div className="metric-value mono">
            {bookmarks.length} / {Object.keys(notes).length}
          </div>
          <div className="metric-sub">按 F 收藏，按 N 记单题笔记</div>
        </div>

        <div className="surface metric-tile">
          <div className="metric-head">
            <span>名词解释熟悉度</span>
            <BookMarked size={14} />
          </div>
          <div className="metric-value mono">
            {termFamiliarIds.length} / {termsBank.totalTerms}
          </div>
          <div className="metric-sub">纯闪卡背诵，不判对错（高频 {termsBank.highFreqCount} 条）</div>
        </div>
      </section>

      <div className="console-grid">
        <section className="surface">
          <div className="section-bar">
            <h2>按课程 10 大模块选题</h2>
            <div className="section-bar-tools">
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedChapters(allChapterIds)}
                type="button"
              >
                全选
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  setSelectedChapters(allChapterIds.filter((id) => !selectedSet.has(id)))
                }
                type="button"
              >
                反选
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedChapters([])}
                type="button"
              >
                清空
              </button>
            </div>
          </div>

          <div className="chapter-table" role="listbox" aria-label="课程模块选择">
            {questionBank.chapters.map((chapter, index) => {
              const isSelected = selectedSet.has(chapter.id)
              const isFocused = focusedRow === index
              const prog = chapterProgress[chapter.id] ?? { done: 0, mistakes: 0 }
              const pct =
                chapter.questionCount > 0
                  ? Math.round((prog.done / chapter.questionCount) * 100)
                  : 0

              return (
                <button
                  aria-selected={isSelected}
                  className={[
                    'chapter-row',
                    isSelected ? 'is-selected' : '',
                    isFocused ? 'is-focused' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  key={chapter.id}
                  onClick={() => {
                    setFocusedRow(index)
                    toggleChapter(chapter.id)
                  }}
                  role="option"
                  type="button"
                >
                  <span className={isSelected ? 'checkbox-box is-checked' : 'checkbox-box'}>
                    {isSelected ? <Check size={11} strokeWidth={3} /> : null}
                  </span>
                  <span className="chapter-num mono">
                    {String(chapter.id).padStart(2, '0')}
                  </span>
                  <span className="chapter-info">
                    <span className="chapter-name">{chapter.title}</span>
                    <span className="chapter-sub">
                      客观 {chapter.objectiveCount} · 大题 {chapter.essayCount} · 名解{' '}
                      {chapter.termCount}
                      {prog.mistakes > 0 ? ` · 错题 ${prog.mistakes}` : ''}
                    </span>
                  </span>
                  <span
                    className="progress-inline"
                    title={`已刷 ${prog.done}/${chapter.questionCount}`}
                  >
                    <span className="progress-track">
                      <span
                        className={pct === 100 ? 'progress-fill is-done' : 'progress-fill'}
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                    <span
                      className="mono"
                      style={{
                        fontSize: 11,
                        color: 'var(--ink-muted)',
                        width: 30,
                        textAlign: 'right',
                      }}
                    >
                      {pct}%
                    </span>
                  </span>
                  <span className="chapter-count mono">{chapter.questionCount} 题</span>
                </button>
              )
            })}
          </div>

          <div className="kbd-hint-strip" style={{ borderTop: '1px solid var(--border)' }}>
            <div className="kbd-hint-list">
              <span className="kbd-hint-item">
                <kbd>↑</kbd>
                <kbd>↓</kbd> 移动模块
              </span>
              <span className="kbd-hint-item">
                <kbd>Space</kbd> 勾选
              </span>
              <span className="kbd-hint-item">
                <kbd>Enter</kbd> 开始刷题
              </span>
            </div>
            <span className="mono">
              已选 {selectedChapters.length} / {questionBank.chapters.length} 模块
            </span>
          </div>
        </section>

        <aside className="config-sidebar">
          <section className="surface config-card">
            <h2>出题配置</h2>

            <div className="config-group">
              <span className="config-label">题型筛选</span>
              <div className="segmented">
                {(
                  [
                    ['all', '全部'],
                    ['objective', '客观'],
                    ['essay', '大题'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    className={typeFilter === val ? 'segmented-btn is-active' : 'segmented-btn'}
                    key={val}
                    onClick={() => setTypeFilter(val)}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="segmented" style={{ marginTop: 4 }}>
                {(
                  [
                    ['single', '单选'],
                    ['multiple', '多选'],
                    ['true-false', '判断'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    className={typeFilter === val ? 'segmented-btn is-active' : 'segmented-btn'}
                    key={val}
                    onClick={() => setTypeFilter(val)}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="config-group">
              <span className="config-label">状态筛选</span>
              <div className="segmented">
                {(
                  [
                    ['all', '全部'],
                    ['unanswered', '未刷'],
                    ['mistakes', '错题'],
                    ['bookmarked', '收藏'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    className={statusFilter === val ? 'segmented-btn is-active' : 'segmented-btn'}
                    key={val}
                    onClick={() => setStatusFilter(val)}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="config-group">
              <span className="config-label">出题顺序</span>
              <div className="segmented">
                <button
                  className={order === 'shuffle' ? 'segmented-btn is-active' : 'segmented-btn'}
                  onClick={() => {
                    setOrder('shuffle')
                    updatePreferences({ defaultOrder: 'shuffle' })
                  }}
                  type="button"
                >
                  随机乱序
                </button>
                <button
                  className={order === 'sequential' ? 'segmented-btn is-active' : 'segmented-btn'}
                  onClick={() => {
                    setOrder('sequential')
                    updatePreferences({ defaultOrder: 'sequential' })
                  }}
                  type="button"
                >
                  题号顺序
                </button>
              </div>
            </div>

            <label className="toggle-row">
              <span>仅看高频真题（≥2 次）</span>
              <button
                aria-checked={highFreqOnly}
                className={highFreqOnly ? 'switch is-on' : 'switch'}
                onClick={() => setHighFreqOnly((v) => !v)}
                role="switch"
                type="button"
              />
            </label>

            <label className="toggle-row">
              <span>随机打乱选择题选项</span>
              <button
                aria-checked={preferences.shuffleOptions}
                className={preferences.shuffleOptions ? 'switch is-on' : 'switch'}
                onClick={() =>
                  updatePreferences({ shuffleOptions: !preferences.shuffleOptions })
                }
                role="switch"
                type="button"
              />
            </label>

            <div className="pool-preview">
              <span>符合条件题目</span>
              <strong className="mono">{previewPool.length} 题</strong>
            </div>

            <button
              className="btn btn-primary"
              disabled={previewPool.length === 0 || selectedChapters.length === 0}
              onClick={handleStartSelected}
              style={{ width: '100%' }}
              type="button"
            >
              <Play size={14} />
              <span>开始练习（{previewPool.length} 题）</span>
            </button>
          </section>

          <section className="surface config-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2>客观题限时模拟</h2>
              <Clock size={14} style={{ color: 'var(--ink-muted)' }} />
            </div>
            <div className="exam-presets">
              <button
                className="preset-btn"
                onClick={() => handleStartExamPreset(20, 15, '客观题快速自测（20题）')}
                type="button"
              >
                <div>
                  <strong>快速自测 · 20 题</strong>
                  <span>随机客观题 · 限时 15 分钟 · 交卷统一判分</span>
                </div>
                <ChevronRight size={14} style={{ color: 'var(--ink-muted)' }} />
              </button>
              <button
                className="preset-btn"
                onClick={() =>
                  handleStartExamPreset(
                    questionBank.objectiveCount,
                    35,
                    `全套客观题通关（${questionBank.objectiveCount}题）`,
                  )
                }
                type="button"
              >
                <div>
                  <strong>全套客观通关 · {questionBank.objectiveCount} 题</strong>
                  <span>覆盖全部单选/多选/判断 · 限时 35 分钟</span>
                </div>
                <ChevronRight size={14} style={{ color: 'var(--ink-muted)' }} />
              </button>
              <button
                className="preset-btn"
                onClick={() => {
                  const next = startConfiguredPractice(
                    {
                      chapterIds: allChapterIds,
                      typeFilter: 'essay',
                      statusFilter: 'all',
                      order: 'sequential',
                      shuffleOptions: false,
                      highFreqOnly: true,
                    },
                    '高频简答大题突击（15题）',
                  )
                  if (next) {
                    navigate('/practice')
                  }
                }}
                type="button"
              >
                <div>
                  <strong>高频大题突击 · 15 题</strong>
                  <span>历年 ≥2 次必背大题 · 默写自评模式</span>
                </div>
                <RotateCw size={14} style={{ color: 'var(--ink-muted)' }} />
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}

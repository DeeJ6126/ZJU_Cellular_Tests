import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  RotateCw,
  Search,
  Star,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useQuiz } from '../context/QuizContext'
import { SourceAttribution } from '../components/SourceAttribution'
import { shouldIgnoreGlobalKey } from '../lib/keyboard'
import { renderMarkdown } from '../lib/markdown'
import { shuffleArray } from '../lib/quizEngine'
import type { TermEntry } from '../types'

type ViewMode = 'flashcard' | 'list'
type TermScope = 'all' | 'highFreq' | 'unfamiliar' | 'bookmarked'

export function TermsPage() {
  const {
    questionBank,
    termsBank,
    termFamiliarIds,
    bookmarks,
    notes,
    toggleTermFamiliar,
    isBookmarked,
    toggleBookmark,
    setNote,
  } = useQuiz()

  const [viewMode, setViewMode] = useState<ViewMode>('flashcard')
  const [scope, setScope] = useState<TermScope>('all')
  const [chapterId, setChapterId] = useState(0)
  const [query, setQuery] = useState('')
  const [hideListAnswers, setHideListAnswers] = useState(false)
  const [expandedListIds, setExpandedListIds] = useState<Record<string, boolean>>({})

  // Flashcard state
  const [deck, setDeck] = useState<TermEntry[]>([])
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [draft, setDraft] = useState('')
  const [showDraftBox, setShowDraftBox] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)

  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const noteInputRef = useRef<HTMLTextAreaElement | null>(null)

  const familiarSet = useMemo(() => new Set(termFamiliarIds), [termFamiliarIds])
  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks])

  const filteredTerms = useMemo(() => {
    const qLower = query.trim().toLowerCase()
    return termsBank.items.filter((item) => {
      if (chapterId > 0 && item.chapterId !== chapterId) {
        return false
      }
      if (scope === 'highFreq' && !item.isHighFreq) {
        return false
      }
      if (scope === 'unfamiliar' && familiarSet.has(item.id)) {
        return false
      }
      if (scope === 'bookmarked' && !bookmarkSet.has(item.id)) {
        return false
      }
      if (qLower) {
        const hay = `${item.term} ${item.chapterTitle} ${item.definition} ${item.source?.textbook ?? ''} ${item.source?.topic ?? ''}`.toLowerCase()
        if (!hay.includes(qLower)) {
          return false
        }
      }
      return true
    })
  }, [termsBank.items, chapterId, scope, query, familiarSet, bookmarkSet])

  const buildDeck = useCallback((items: TermEntry[], shouldShuffle: boolean) => {
    const next = shouldShuffle ? shuffleArray(items) : [...items]
    setDeck(next)
    setIndex(0)
    setRevealed(false)
    setDraft('')
  }, [])

  // Rebuild deck when filter scope or chapter changes (not on familiar toggle so current card doesn't vanish mid-view)
  const filteredRef = useRef(filteredTerms)
  filteredRef.current = filteredTerms

  useEffect(() => {
    buildDeck(filteredRef.current, false)
  }, [scope, chapterId, buildDeck])

  const current = deck[index] ?? null
  const currentFamiliar = current ? familiarSet.has(current.id) : false
  const currentBookmarked = current ? isBookmarked(current.id) : false
  const currentDefHtml = useMemo(
    () => (current ? renderMarkdown(current.definition) : ''),
    [current],
  )

  useEffect(() => {
    setRevealed(false)
    setDraft('')
    setNoteOpen(Boolean(current && notes[current.id]))
  }, [current?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const goPrev = useCallback(() => {
    if (!deck.length) {
      return
    }
    setIndex((i) => (i - 1 + deck.length) % deck.length)
  }, [deck.length])

  const goNext = useCallback(() => {
    if (!deck.length) {
      return
    }
    setIndex((i) => (i + 1) % deck.length)
  }, [deck.length])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur()
        }
        return
      }
      if (shouldIgnoreGlobalKey(event)) {
        return
      }
      if (viewMode === 'list') {
        if (event.key === '/') {
          event.preventDefault()
          searchInputRef.current?.focus()
        }
        return
      }
      const key = event.key
      if (key === ' ' || key === 'Enter') {
        event.preventDefault()
        setRevealed((v) => !v)
      } else if (key === 'ArrowRight' || key === 'l' || key === 'L') {
        event.preventDefault()
        goNext()
      } else if (key === 'ArrowLeft' || key === 'h' || key === 'H') {
        event.preventDefault()
        goPrev()
      } else if ((key === 'k' || key === 'K') && current) {
        event.preventDefault()
        toggleTermFamiliar(current.id)
      } else if ((key === 'f' || key === 'F') && current) {
        event.preventDefault()
        toggleBookmark(current.id)
      } else if ((key === 'n' || key === 'N') && current) {
        event.preventDefault()
        setNoteOpen(true)
        window.setTimeout(() => noteInputRef.current?.focus(), 0)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [viewMode, current, goNext, goPrev, toggleTermFamiliar, toggleBookmark])

  return (
    <div className="stack-lg">
      <section className="dashboard-header">
        <div className="dashboard-title">
          <h1>名词解释背诵</h1>
          <p>
            收录 {termsBank.totalTerms} 条高频与历年常考名词解释（已熟悉{' '}
            <strong className="mono">{termFamiliarIds.length}</strong> 条）。纯记忆模式，不判对错。
          </p>
        </div>

        <div className="quick-actions">
          <div className="segmented" style={{ width: 204 }}>
            <button
              className={viewMode === 'flashcard' ? 'segmented-btn is-active' : 'segmented-btn'}
              onClick={() => setViewMode('flashcard')}
              type="button"
            >
              卡片背诵
            </button>
            <button
              className={viewMode === 'list' ? 'segmented-btn is-active' : 'segmented-btn'}
              onClick={() => setViewMode('list')}
              type="button"
            >
              全表速览
            </button>
          </div>

          {viewMode === 'flashcard' ? (
            <button
              className="btn btn-secondary"
              disabled={filteredTerms.length === 0}
              onClick={() => buildDeck(filteredTerms, true)}
              type="button"
            >
              <RotateCw size={14} />
              <span>乱序洗牌</span>
            </button>
          ) : (
            <button
              className="btn btn-secondary"
              onClick={() => {
                setHideListAnswers((v) => !v)
                setExpandedListIds({})
              }}
              type="button"
            >
              {hideListAnswers ? <Eye size={14} /> : <EyeOff size={14} />}
              <span>{hideListAnswers ? '显示全部释义' : '隐藏释义自测'}</span>
            </button>
          )}
        </div>
      </section>

      <section className="surface filter-toolbar">
        <div className="segmented" style={{ width: 320 }}>
          {(
            [
              ['all', `全部 (${termsBank.totalTerms})`],
              ['highFreq', `高频 (${termsBank.highFreqCount})`],
              ['unfamiliar', `未熟悉 (${termsBank.totalTerms - termFamiliarIds.length})`],
              ['bookmarked', '收藏'],
            ] as const
          ).map(([val, label]) => (
            <button
              className={scope === val ? 'segmented-btn is-active' : 'segmented-btn'}
              key={val}
              onClick={() => setScope(val)}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>

        <select
          aria-label="按模块筛选名词解释"
          className="select-control"
          onChange={(e) => setChapterId(Number(e.target.value))}
          value={chapterId}
        >
          <option value={0}>全部 10 大模块</option>
          {questionBank.chapters
            .filter((ch) => ch.termCount > 0)
            .map((ch) => (
              <option key={ch.id} value={ch.id}>
                {String(ch.id).padStart(2, '0')} · {ch.title}（{ch.termCount}）
              </option>
            ))}
        </select>

        {viewMode === 'list' ? (
          <div className="search-field" style={{ flex: '1 1 220px' }}>
            <Search size={14} />
            <input
              aria-label="搜索词条或释义"
              className="search-input"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索名词或关键词..."
              ref={searchInputRef}
              type="text"
              value={query}
            />
            <span className="search-kbd">
              <kbd>/</kbd>
            </span>
          </div>
        ) : null}
      </section>

      {viewMode === 'flashcard' ? (
        !current ? (
          <div className="surface state-box" style={{ width: '100%' }}>
            <h2>当前筛选条件下没有词条</h2>
            <p>可切换“全部”或选择其他模块继续背诵。</p>
            <div className="state-actions">
              <button
                className="btn btn-primary"
                onClick={() => {
                  setScope('all')
                  setChapterId(0)
                }}
                type="button"
              >
                查看全部词条
              </button>
            </div>
          </div>
        ) : (
          <div className="stack-md">
            <section className="surface" style={{ overflow: 'hidden' }}>
              <div className="practice-topbar">
                <div className="practice-title-group">
                  <h1>名词解释闪卡</h1>
                  <span className="tag mono">
                    {index + 1} / {deck.length}
                  </span>
                </div>
                <div className="practice-stats">
                  <span>
                    已熟悉 <strong className="mono">{termFamiliarIds.length}</strong> /{' '}
                    {termsBank.totalTerms}
                  </span>
                  <button
                    className={showDraftBox ? 'btn btn-secondary btn-sm is-active' : 'btn btn-ghost btn-sm'}
                    onClick={() => setShowDraftBox((v) => !v)}
                    type="button"
                  >
                    <span>{showDraftBox ? '收起默写框' : '开启默写框'}</span>
                  </button>
                </div>
              </div>
              <div className="thin-progress" aria-hidden="true">
                <div
                  className="thin-progress-bar"
                  style={{ width: `${((index + 1) / deck.length) * 100}%` }}
                />
              </div>
            </section>

            <section className="surface term-flashcard">
              <div className="question-meta-row">
                <div className="question-tags">
                  <span className="tag">{current.chapterTitle}</span>
                  {current.isHighFreq ? <span className="tag tag-accent">高频名解</span> : null}
                  {current.examYears.map((yr) => (
                    <span className="tag mono" key={yr}>
                      {yr}
                    </span>
                  ))}
                  {currentFamiliar ? <span className="tag tag-correct">已熟悉</span> : null}
                </div>

                <div className="question-tools">
                  <button
                    aria-label={currentFamiliar ? '取消已熟悉' : '标记已熟悉'}
                    className={currentFamiliar ? 'btn btn-secondary btn-sm is-active' : 'btn btn-ghost btn-sm'}
                    onClick={() => toggleTermFamiliar(current.id)}
                    title="标记已熟悉 (K)"
                    type="button"
                  >
                    <Check size={13} />
                    <span>{currentFamiliar ? '已熟悉' : '标为熟悉'}</span>
                    <kbd>K</kbd>
                  </button>
                  <button
                    aria-label={currentBookmarked ? '取消收藏' : '收藏词条'}
                    className={currentBookmarked ? 'icon-btn is-active' : 'icon-btn'}
                    onClick={() => toggleBookmark(current.id)}
                    title="收藏词条 (F)"
                    type="button"
                  >
                    <Star size={15} fill={currentBookmarked ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    aria-label="词条笔记"
                    className={noteOpen || notes[current.id] ? 'icon-btn is-active' : 'icon-btn'}
                    onClick={() => {
                      setNoteOpen((v) => !v)
                      if (!noteOpen) {
                        window.setTimeout(() => noteInputRef.current?.focus(), 0)
                      }
                    }}
                    title="词条笔记 (N)"
                    type="button"
                  >
                    <FileText size={15} />
                  </button>
                </div>
              </div>

              <div
                className="term-card-face"
                onClick={() => setRevealed((v) => !v)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setRevealed((v) => !v)
                  }
                }}
              >
                <h2 className="term-card-title">{current.term}</h2>
                {!revealed ? (
                  <p className="term-card-hint">
                    先在脑中复述“本质定位 + 核心机制/功能”，点击卡片或按 <kbd>Space</kbd> 核对释义
                  </p>
                ) : (
                  <div className="term-card-answer">
                    <div
                      className="md-body"
                      dangerouslySetInnerHTML={{ __html: currentDefHtml }}
                    />
                    <SourceAttribution
                      examYears={current.examYears}
                      itemKind="term"
                      source={current.source}
                    />
                  </div>
                )}
              </div>

              {showDraftBox ? (
                <textarea
                  className="essay-draft-input"
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="可选：在此默写关键词再翻面核对（按 Esc 退出编辑）..."
                  rows={3}
                  value={draft}
                />
              ) : null}

              <div className="action-bar">
                <div className="action-group">
                  <button
                    className="btn btn-primary"
                    onClick={() => setRevealed((v) => !v)}
                    type="button"
                  >
                    {revealed ? <EyeOff size={14} /> : <Eye size={14} />}
                    <span>{revealed ? '收起释义' : '展开参考释义'}</span>
                    <kbd>Space</kbd>
                  </button>
                </div>

                <div className="action-group">
                  <button className="btn btn-secondary" onClick={goPrev} type="button">
                    <ChevronLeft size={14} />
                    <span>上一条</span>
                  </button>
                  <button className="btn btn-secondary" onClick={goNext} type="button">
                    <span>下一条</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>

              {noteOpen ? (
                <div className="note-box">
                  <label htmlFor="term-note-input">
                    <span>词条笔记（自动保存，按 Esc 退出编辑）</span>
                    {notes[current.id] ? (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setNote(current.id, '')}
                        type="button"
                      >
                        清空
                      </button>
                    ) : null}
                  </label>
                  <textarea
                    className="note-textarea"
                    id="term-note-input"
                    onChange={(e) => setNote(current.id, e.target.value)}
                    placeholder="记一句助记词或易混概念对比..."
                    ref={noteInputRef}
                    value={notes[current.id] ?? ''}
                  />
                </div>
              ) : null}
            </section>

            <section className="surface kbd-hint-strip">
              <div className="kbd-hint-list">
                <span className="kbd-hint-item">
                  <kbd>Space</kbd> / <kbd>Enter</kbd> 翻面看释义
                </span>
                <span className="kbd-hint-item">
                  <kbd>←</kbd>
                  <kbd>→</kbd> 切词条
                </span>
                <span className="kbd-hint-item">
                  <kbd>K</kbd> 标为熟悉
                </span>
                <span className="kbd-hint-item">
                  <kbd>F</kbd> 收藏
                </span>
                <span className="kbd-hint-item">
                  <kbd>N</kbd> 笔记
                </span>
              </div>
              <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                名词解释仅作记忆背诵，不计入错题与正确率
              </span>
            </section>
          </div>
        )
      ) : (
        <section className="item-list">
          {filteredTerms.length === 0 ? (
            <div className="surface state-box" style={{ width: '100%' }}>
              <h2>没有匹配的词条</h2>
              <p>尝试换个关键词或清空筛选条件。</p>
            </div>
          ) : (
            filteredTerms.map((item) => {
              const isFam = familiarSet.has(item.id)
              const isStar = bookmarkSet.has(item.id)
              const showDef = !hideListAnswers || Boolean(expandedListIds[item.id])
              return (
                <article className="surface item-card" key={item.id}>
                  <div className="question-meta-row">
                    <div className="question-tags">
                      <strong className="term-list-title">{item.term}</strong>
                      <span className="tag">{item.chapterTitle}</span>
                      {item.isHighFreq ? <span className="tag tag-accent">高频</span> : null}
                      {item.examYears.map((yr) => (
                        <span className="tag mono" key={yr}>
                          {yr}
                        </span>
                      ))}
                    </div>
                    <div className="question-tools">
                      {hideListAnswers ? (
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() =>
                            setExpandedListIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                          }
                          type="button"
                        >
                          {showDef ? '隐藏' : '查看释义'}
                        </button>
                      ) : null}
                      <button
                        className={isFam ? 'btn btn-secondary btn-sm is-active' : 'btn btn-ghost btn-sm'}
                        onClick={() => toggleTermFamiliar(item.id)}
                        type="button"
                      >
                        <Check size={12} />
                        <span>{isFam ? '已熟悉' : '熟悉'}</span>
                      </button>
                      <button
                        aria-label={isStar ? '取消收藏' : '收藏'}
                        className={isStar ? 'icon-btn is-active' : 'icon-btn'}
                        onClick={() => toggleBookmark(item.id)}
                        type="button"
                      >
                        <Star size={14} fill={isStar ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>
                  {showDef ? (
                    <div className="term-list-def">
                      <div
                        className="md-body"
                        dangerouslySetInnerHTML={{ __html: renderMarkdown(item.definition) }}
                      />
                      <SourceAttribution
                        examYears={item.examYears}
                        itemKind="term"
                        source={item.source}
                      />
                    </div>
                  ) : null}
                </article>
              )
            })
          )}
        </section>
      )}
    </div>
  )
}

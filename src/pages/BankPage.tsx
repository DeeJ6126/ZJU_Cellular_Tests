import { Eye, EyeOff, Play, Search, Star } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuiz } from '../context/QuizContext'
import { SourceAttribution } from '../components/SourceAttribution'
import { shouldIgnoreGlobalKey } from '../lib/keyboard'
import { renderMarkdown } from '../lib/markdown'
import { formatOptionLabel, getQuestionTypeLabel, isObjectiveQuestion } from '../lib/quizEngine'

type BankTypeFilter = 'all' | 'objective' | 'essay' | 'term'

export function BankPage() {
  const { questionBank, termsBank, mistakes, bookmarks, toggleBookmark, startSingleQuestionList } =
    useQuiz()
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [chapterId, setChapterId] = useState(0)
  const [typeFilter, setTypeFilter] = useState<BankTypeFilter>('all')
  const [showAnswers, setShowAnswers] = useState(true)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const mistakeSet = useMemo(() => new Set(mistakes.map((m) => m.questionId)), [mistakes])
  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks])

  const filteredQuestions = useMemo(() => {
    if (typeFilter === 'term') {
      return []
    }
    const qLower = query.trim().toLowerCase()
    return questionBank.questions.filter((item) => {
      if (chapterId > 0 && item.chapterId !== chapterId) {
        return false
      }
      if (typeFilter === 'objective' && !isObjectiveQuestion(item)) {
        return false
      }
      if (typeFilter === 'essay' && item.type !== 'essay') {
        return false
      }
      if (!qLower) {
        return true
      }
      const haystack = [
        item.chapterTitle,
        item.prompt,
        ...(item.options ?? []).map((o) => o.text),
        item.explanation?.summary ?? '',
        item.referenceAnswer ?? '',
        item.source?.textbook ?? '',
        item.source?.topic ?? '',
        item.source?.notes ?? '',
        ...item.examYears,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(qLower)
    })
  }, [questionBank.questions, query, chapterId, typeFilter])

  const filteredTerms = useMemo(() => {
    if (typeFilter !== 'all' && typeFilter !== 'term') {
      return []
    }
    const qLower = query.trim().toLowerCase()
    return termsBank.items.filter((item) => {
      if (chapterId > 0 && item.chapterId !== chapterId) {
        return false
      }
      if (!qLower) {
        return true
      }
      const hay = `${item.term} ${item.chapterTitle} ${item.definition} ${item.source?.textbook ?? ''} ${item.source?.topic ?? ''} ${item.source?.notes ?? ''} ${item.examYears.join(' ')}`.toLowerCase()
      return hay.includes(qLower)
    })
  }, [termsBank.items, query, chapterId, typeFilter])

  const totalMatches = filteredQuestions.length + filteredTerms.length

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && document.activeElement === inputRef.current) {
        inputRef.current?.blur()
        return
      }
      if (shouldIgnoreGlobalKey(event)) {
        return
      }
      if (event.key === '/') {
        event.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function handlePracticeFiltered() {
    if (!filteredQuestions.length) {
      return
    }
    const label = query.trim()
      ? `检索刷题：“${query.trim()}”`
      : chapterId > 0
        ? `模块 ${chapterId} 顺序刷题`
        : '筛选题库练习'
    const next = startSingleQuestionList(
      filteredQuestions.map((q) => q.id),
      label,
      'sequential',
    )
    if (next) {
      navigate('/practice')
    }
  }

  return (
    <div className="stack-lg">
      <section className="dashboard-header">
        <div className="dashboard-title">
          <h1>全库检索与背题</h1>
          <p>
            即时搜索全部 {questionBank.totalQuestions + termsBank.totalTerms}{' '}
            条内容（客观题、简答大题、名词解释），支持隐藏答案自测或导入刷题。
          </p>
        </div>

        <div className="quick-actions">
          <button
            className="btn btn-secondary"
            onClick={() => setShowAnswers((v) => !v)}
            type="button"
          >
            {showAnswers ? <EyeOff size={14} /> : <Eye size={14} />}
            <span>{showAnswers ? '隐藏答案自测' : '显示答案与解析'}</span>
          </button>
          <button
            className="btn btn-primary"
            disabled={filteredQuestions.length === 0}
            onClick={handlePracticeFiltered}
            type="button"
          >
            <Play size={14} />
            <span>刷筛选题目（{filteredQuestions.length}）</span>
          </button>
        </div>
      </section>

      <section className="surface filter-toolbar">
        <div className="search-field">
          <Search size={14} />
          <input
            aria-label="检索题干、选项、名词或年份"
            className="search-input"
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索关键词、信号通路、蛋白名或年份（如 25-26）..."
            ref={inputRef}
            type="text"
            value={query}
          />
          <span className="search-kbd">
            <kbd>/</kbd>
          </span>
        </div>

        <select
          aria-label="筛选模块"
          className="select-control"
          onChange={(e) => setChapterId(Number(e.target.value))}
          value={chapterId}
        >
          <option value={0}>全部 10 大模块</option>
          {questionBank.chapters.map((ch) => (
            <option key={ch.id} value={ch.id}>
              {String(ch.id).padStart(2, '0')} · {ch.title}
            </option>
          ))}
        </select>

        <div className="segmented" style={{ width: 260 }}>
          {(
            [
              ['all', '全部'],
              ['objective', '客观'],
              ['essay', '大题'],
              ['term', '名解'],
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
      </section>

      <section className="item-list">
        {totalMatches === 0 ? (
          <div className="surface state-box" style={{ width: '100%' }}>
            <h2>没有匹配的内容</h2>
            <p>尝试换个关键词或清空模块过滤条件。</p>
          </div>
        ) : (
          <>
            {filteredQuestions.map((item) => {
              const isObj = isObjectiveQuestion(item)
              const starred = bookmarkSet.has(item.id)
              const inMistake = mistakeSet.has(item.id)
              return (
                <article className="surface item-card" key={item.id}>
                  <div className="question-meta-row">
                    <div className="question-tags">
                      <span className={item.type === 'essay' ? 'tag tag-accent' : 'tag'}>
                        {getQuestionTypeLabel(item.type)}
                      </span>
                      <span className="tag">{item.chapterTitle}</span>
                      {item.isHighFreq ? <span className="tag tag-accent">高频</span> : null}
                      {item.isAdapted ? <span className="tag tag-missed">联想题目</span> : null}
                      {item.examYears.map((yr) => (
                        <span className="tag mono" key={yr}>
                          {yr}
                        </span>
                      ))}
                      {inMistake ? <span className="tag tag-wrong">错题本</span> : null}
                    </div>
                    <button
                      aria-label={starred ? '取消收藏' : '收藏'}
                      className={starred ? 'icon-btn is-active' : 'icon-btn'}
                      onClick={() => toggleBookmark(item.id)}
                      type="button"
                    >
                      <Star size={14} fill={starred ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <p className="item-prompt">{item.prompt}</p>

                  {isObj && item.options ? (
                    <div className="compact-options">
                      {item.options.map((opt) => {
                        const isAns = showAnswers && (item.answerKeys ?? []).includes(opt.key)
                        return (
                          <div
                            className={isAns ? 'compact-opt is-answer' : 'compact-opt'}
                            key={opt.key}
                          >
                            <span className="mono">{formatOptionLabel(item, opt.key)}.</span>
                            <span>{opt.text}</span>
                          </div>
                        )
                      })}
                    </div>
                  ) : null}

                  {showAnswers ? (
                    <div className="explanation-box">
                      {isObj && item.explanation ? (
                        <p className="explanation-summary">{item.explanation.summary}</p>
                      ) : item.referenceAnswer ? (
                        <div
                          className="md-body"
                          dangerouslySetInnerHTML={{ __html: renderMarkdown(item.referenceAnswer) }}
                        />
                      ) : null}
                      <SourceAttribution
                        examYears={item.examYears}
                        itemKind={isObj ? 'objective' : 'essay'}
                        source={item.source}
                      />
                    </div>
                  ) : null}
                </article>
              )
            })}

            {filteredTerms.map((term) => {
              const starred = bookmarkSet.has(term.id)
              return (
                <article className="surface item-card" key={term.id}>
                  <div className="question-meta-row">
                    <div className="question-tags">
                      <span className="tag">名词解释</span>
                      <span className="tag">{term.chapterTitle}</span>
                      {term.isHighFreq ? <span className="tag tag-accent">高频</span> : null}
                      {term.examYears.map((yr) => (
                        <span className="tag mono" key={yr}>
                          {yr}
                        </span>
                      ))}
                    </div>
                    <button
                      aria-label={starred ? '取消收藏' : '收藏'}
                      className={starred ? 'icon-btn is-active' : 'icon-btn'}
                      onClick={() => toggleBookmark(term.id)}
                      type="button"
                    >
                      <Star size={14} fill={starred ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <p className="item-prompt">{term.term}</p>
                  {showAnswers ? (
                    <div className="explanation-box">
                      <div
                        className="md-body"
                        dangerouslySetInnerHTML={{ __html: renderMarkdown(term.definition) }}
                      />
                      <SourceAttribution
                        examYears={term.examYears}
                        itemKind="term"
                        source={term.source}
                      />
                    </div>
                  ) : null}
                </article>
              )
            })}
          </>
        )}
      </section>
    </div>
  )
}

import { Eye, EyeOff, FileText, Play, Star, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuiz } from '../context/QuizContext'
import { SourceAttribution } from '../components/SourceAttribution'
import { renderMarkdown } from '../lib/markdown'
import { formatOptionLabel, getQuestionTypeLabel, isObjectiveQuestion } from '../lib/quizEngine'

type NotebookTab = 'mistakes' | 'bookmarks'

export function MistakesPage() {
  const {
    questionBank,
    questionMap,
    termMap,
    mistakes,
    bookmarks,
    notes,
    removeMistake,
    clearMistakes,
    toggleBookmark,
    startMistakesPractice,
    startBookmarksPractice,
    startSingleQuestionList,
  } = useQuiz()
  const navigate = useNavigate()

  const [tab, setTab] = useState<NotebookTab>('mistakes')
  const [chapterFilter, setChapterFilter] = useState<number>(0)
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({})
  const [confirmClear, setConfirmClear] = useState(false)

  const mistakeEntries = useMemo(() => {
    return mistakes
      .map((record) => ({ record, question: questionMap[record.questionId] }))
      .filter(
        (item): item is { record: (typeof mistakes)[number]; question: NonNullable<(typeof questionMap)[string]> } =>
          Boolean(item.question),
      )
      .filter((item) => chapterFilter === 0 || item.question.chapterId === chapterFilter)
  }, [mistakes, questionMap, chapterFilter])

  const bookmarkQuestionEntries = useMemo(() => {
    const ids = Array.from(new Set([...bookmarks, ...Object.keys(notes)]))
    return ids
      .map((id) => questionMap[id])
      .filter((q): q is NonNullable<(typeof questionMap)[string]> => Boolean(q))
      .filter((q) => chapterFilter === 0 || q.chapterId === chapterFilter)
  }, [bookmarks, notes, questionMap, chapterFilter])

  const bookmarkTermEntries = useMemo(() => {
    const ids = Array.from(new Set([...bookmarks, ...Object.keys(notes)]))
    return ids
      .map((id) => termMap[id])
      .filter((t): t is NonNullable<(typeof termMap)[string]> => Boolean(t))
      .filter((t) => chapterFilter === 0 || t.chapterId === chapterFilter)
  }, [bookmarks, notes, termMap, chapterFilter])

  const totalBookmarkItems = bookmarkQuestionEntries.length + bookmarkTermEntries.length

  function toggleReveal(id: string) {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  function handleStartMistakes() {
    const next = startMistakesPractice(chapterFilter > 0 ? [chapterFilter] : undefined)
    if (next) {
      navigate('/practice')
    }
  }

  function handleStartBookmarks() {
    if (chapterFilter > 0) {
      const ids = bookmarkQuestionEntries.map((q) => q.id)
      const next = startSingleQuestionList(ids, `模块 ${chapterFilter} 收藏与笔记专项`)
      if (next) {
        navigate('/practice')
      }
      return
    }
    const next = startBookmarksPractice()
    if (next) {
      navigate('/practice')
    }
  }

  function handleClearMistakes() {
    if (!confirmClear) {
      setConfirmClear(true)
      return
    }
    clearMistakes()
    setConfirmClear(false)
  }

  return (
    <div className="stack-lg">
      <section className="dashboard-header">
        <div className="dashboard-title">
          <h1>错题本与收藏</h1>
          <p>默认隐藏标准答案，避免重练前剧透；名词解释仅支持收藏与笔记，不进入错题本。</p>
        </div>

        <div className="quick-actions">
          {tab === 'mistakes' ? (
            <>
              <button
                className="btn btn-primary"
                disabled={mistakeEntries.length === 0}
                onClick={handleStartMistakes}
                type="button"
              >
                <Play size={14} />
                <span>重练当前错题（{mistakeEntries.length}）</span>
              </button>
              {mistakes.length > 0 ? (
                <button
                  className={confirmClear ? 'btn btn-danger' : 'btn btn-ghost'}
                  onClick={handleClearMistakes}
                  type="button"
                >
                  <Trash2 size={14} />
                  <span>{confirmClear ? '确认清空错题本' : '清空错题本'}</span>
                </button>
              ) : null}
            </>
          ) : (
            <button
              className="btn btn-primary"
              disabled={bookmarkQuestionEntries.length === 0}
              onClick={handleStartBookmarks}
              type="button"
            >
              <Play size={14} />
              <span>刷收藏题目（{bookmarkQuestionEntries.length}）</span>
            </button>
          )}
        </div>
      </section>

      <section className="surface filter-toolbar">
        <div className="segmented" style={{ width: 280 }}>
          <button
            className={tab === 'mistakes' ? 'segmented-btn is-active' : 'segmented-btn'}
            onClick={() => {
              setTab('mistakes')
              setConfirmClear(false)
            }}
            type="button"
          >
            错题本（{mistakes.length}）
          </button>
          <button
            className={tab === 'bookmarks' ? 'segmented-btn is-active' : 'segmented-btn'}
            onClick={() => setTab('bookmarks')}
            type="button"
          >
            收藏与笔记（{Array.from(new Set([...bookmarks, ...Object.keys(notes)])).length}）
          </button>
        </div>

        <select
          aria-label="按模块筛选"
          className="select-control"
          onChange={(e) => setChapterFilter(Number(e.target.value))}
          value={chapterFilter}
        >
          <option value={0}>全部 10 大模块</option>
          {questionBank.chapters.map((ch) => (
            <option key={ch.id} value={ch.id}>
              {String(ch.id).padStart(2, '0')} · {ch.title}
            </option>
          ))}
        </select>
      </section>

      {tab === 'mistakes' ? (
        mistakeEntries.length === 0 ? (
          <div className="surface state-box" style={{ width: '100%' }}>
            <h2>{mistakes.length === 0 ? '错题本为空' : '该模块暂无错题'}</h2>
            <p>客观题答错、选“不知道”，或简答大题自评“没答全”的题目会自动收录到这里。</p>
            <div className="state-actions">
              <Link className="btn btn-primary" to="/">
                去控制台开刷
              </Link>
            </div>
          </div>
        ) : (
          <section className="item-list">
            {mistakeEntries.map(({ record, question }) => {
              const revealed = Boolean(revealedIds[question.id])
              const noteText = notes[question.id]
              const isObj = isObjectiveQuestion(question)
              return (
                <article className="surface item-card" key={question.id}>
                  <div className="question-meta-row">
                    <div className="question-tags">
                      <span className={question.type === 'essay' ? 'tag tag-accent' : 'tag'}>
                        {getQuestionTypeLabel(question.type)}
                      </span>
                      <span className="tag">{question.chapterTitle}</span>
                      {question.isAdapted ? <span className="tag tag-missed">联想题目</span> : null}
                      <span className="tag tag-wrong mono">错 {record.wrongCount} 次</span>
                    </div>

                    <div className="question-tools">
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => toggleReveal(question.id)}
                        type="button"
                      >
                        {revealed ? <EyeOff size={13} /> : <Eye size={13} />}
                        <span>{revealed ? '收起答案' : '展开答案'}</span>
                      </button>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => removeMistake(question.id)}
                        type="button"
                      >
                        <Trash2 size={13} />
                        <span>移出</span>
                      </button>
                    </div>
                  </div>

                  <p className="item-prompt">{question.prompt}</p>

                  {isObj && question.options ? (
                    <div className="compact-options">
                      {question.options.map((opt) => {
                        const isAns = revealed && (question.answerKeys ?? []).includes(opt.key)
                        return (
                          <div
                            className={isAns ? 'compact-opt is-answer' : 'compact-opt'}
                            key={opt.key}
                          >
                            <span className="mono">{formatOptionLabel(question, opt.key)}.</span>
                            <span>{opt.text}</span>
                          </div>
                        )
                      })}
                    </div>
                  ) : null}

                  {revealed ? (
                    <div className="explanation-box">
                      {isObj && question.explanation ? (
                        <p className="explanation-summary">{question.explanation.summary}</p>
                      ) : question.referenceAnswer ? (
                        <div
                          className="md-body"
                          dangerouslySetInnerHTML={{
                            __html: renderMarkdown(question.referenceAnswer),
                          }}
                        />
                      ) : null}
                      <SourceAttribution
                        examYears={question.examYears}
                        itemKind={isObj ? 'objective' : 'essay'}
                        source={question.source}
                      />
                    </div>
                  ) : null}

                  {noteText ? (
                    <div className="saved-note-preview">
                      <FileText size={13} />
                      <span>{noteText}</span>
                    </div>
                  ) : null}
                </article>
              )
            })}
          </section>
        )
      ) : totalBookmarkItems === 0 ? (
        <div className="surface state-box" style={{ width: '100%' }}>
          <h2>暂无收藏或笔记</h2>
          <p>刷题或背名词解释时按 F 收藏、按 N 写笔记，会自动汇总在此。</p>
          <div className="state-actions">
            <Link className="btn btn-primary" to="/">
              返回控制台
            </Link>
          </div>
        </div>
      ) : (
        <section className="item-list">
          {bookmarkQuestionEntries.map((question) => {
            const revealed = Boolean(revealedIds[question.id])
            const noteText = notes[question.id]
            const starred = bookmarks.includes(question.id)
            const isObj = isObjectiveQuestion(question)
            return (
              <article className="surface item-card" key={question.id}>
                <div className="question-meta-row">
                  <div className="question-tags">
                    <span className={question.type === 'essay' ? 'tag tag-accent' : 'tag'}>
                      {getQuestionTypeLabel(question.type)}
                    </span>
                    <span className="tag">{question.chapterTitle}</span>
                    {question.isAdapted ? <span className="tag tag-missed">联想题目</span> : null}
                  </div>
                  <div className="question-tools">
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => toggleReveal(question.id)}
                      type="button"
                    >
                      {revealed ? <EyeOff size={13} /> : <Eye size={13} />}
                      <span>{revealed ? '收起答案' : '展开答案'}</span>
                    </button>
                    <button
                      className={starred ? 'icon-btn is-active' : 'icon-btn'}
                      onClick={() => toggleBookmark(question.id)}
                      type="button"
                    >
                      <Star size={14} fill={starred ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>

                <p className="item-prompt">{question.prompt}</p>

                {revealed ? (
                  <div className="explanation-box">
                    {isObj && question.explanation ? (
                      <>
                        <p style={{ marginBottom: 6, fontSize: 12, color: 'var(--correct)' }}>
                          标准答案：
                          <strong className="mono">
                            {(question.answerKeys ?? [])
                              .map((k) => formatOptionLabel(question, k))
                              .join(' ')}
                          </strong>
                        </p>
                        <p className="explanation-summary">{question.explanation.summary}</p>
                      </>
                    ) : question.referenceAnswer ? (
                      <div
                        className="md-body"
                        dangerouslySetInnerHTML={{
                          __html: renderMarkdown(question.referenceAnswer),
                        }}
                      />
                    ) : null}
                    <SourceAttribution
                      examYears={question.examYears}
                      itemKind={isObj ? 'objective' : 'essay'}
                      source={question.source}
                    />
                  </div>
                ) : null}

                {noteText ? (
                  <div className="saved-note-preview">
                    <FileText size={13} />
                    <span>{noteText}</span>
                  </div>
                ) : null}
              </article>
            )
          })}

          {bookmarkTermEntries.map((term) => {
            const revealed = Boolean(revealedIds[term.id])
            const noteText = notes[term.id]
            const starred = bookmarks.includes(term.id)
            return (
              <article className="surface item-card" key={term.id}>
                <div className="question-meta-row">
                  <div className="question-tags">
                    <span className="tag">名词解释</span>
                    <span className="tag">{term.chapterTitle}</span>
                    {term.isHighFreq ? <span className="tag tag-accent">高频</span> : null}
                  </div>
                  <div className="question-tools">
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => toggleReveal(term.id)}
                      type="button"
                    >
                      {revealed ? <EyeOff size={13} /> : <Eye size={13} />}
                      <span>{revealed ? '收起释义' : '展开释义'}</span>
                    </button>
                    <button
                      className={starred ? 'icon-btn is-active' : 'icon-btn'}
                      onClick={() => toggleBookmark(term.id)}
                      type="button"
                    >
                      <Star size={14} fill={starred ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>
                <p className="item-prompt">{term.term}</p>
                {revealed ? (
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
                {noteText ? (
                  <div className="saved-note-preview">
                    <FileText size={13} />
                    <span>{noteText}</span>
                  </div>
                ) : null}
              </article>
            )
          })}
        </section>
      )}
    </div>
  )
}

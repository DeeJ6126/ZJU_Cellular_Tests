import { AlertCircle, CheckCircle2, Play, RotateCw, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuiz } from '../context/QuizContext'
import { SourceAttribution } from '../components/SourceAttribution'
import { renderMarkdown } from '../lib/markdown'
import {
  computeSessionSummary,
  formatDuration,
  formatOptionLabel,
  getQuestionTypeLabel,
  isObjectiveQuestion,
} from '../lib/quizEngine'

type ReviewFilter = 'all' | 'wrong' | 'correct'

export function ResultsPage() {
  const { session, questionMap, restartSession, startSingleQuestionList, clearSession } = useQuiz()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<ReviewFilter>('wrong')

  const summary = useMemo(() => {
    if (!session) {
      return null
    }
    return computeSessionSummary(session, questionMap)
  }, [session, questionMap])

  const reviewItems = useMemo(() => {
    if (!session) {
      return []
    }
    return session.questionOrder
      .map((id, idx) => ({
        index: idx + 1,
        question: questionMap[id],
        answer: session.answers[id],
      }))
      .filter((item) => Boolean(item.question))
  }, [session, questionMap])

  const wrongIds = useMemo(
    () =>
      reviewItems
        .filter((item) => !item.answer || !item.answer.isCorrect)
        .map((item) => item.question.id),
    [reviewItems],
  )

  const filteredItems = useMemo(() => {
    if (filter === 'all') {
      return reviewItems
    }
    if (filter === 'wrong') {
      return reviewItems.filter((item) => !item.answer || !item.answer.isCorrect)
    }
    return reviewItems.filter((item) => Boolean(item.answer?.isCorrect))
  }, [reviewItems, filter])

  if (!session || !summary) {
    return (
      <div className="center-screen">
        <div className="surface state-box">
          <h1>暂无本轮结算数据</h1>
          <p>开始一轮刷题或模拟考后，可在这里查看正确率与错题复盘。</p>
          <div className="state-actions">
            <Link className="btn btn-primary" to="/">
              返回控制台
            </Link>
          </div>
        </div>
      </div>
    )
  }

  function handleRetryWrong() {
    const next = startSingleQuestionList(wrongIds, `${session?.title ?? '本轮'} · 错题重练`)
    if (next) {
      navigate('/practice')
    }
  }

  function handleRestart() {
    const next = restartSession()
    if (next) {
      navigate('/practice')
    }
  }

  return (
    <div className="stack-lg">
      <section className="dashboard-header">
        <div className="dashboard-title">
          <h1>{session.title} · 结算复盘</h1>
          <p>
            共 {summary.total} 题，已作答 {summary.answered} 题，用时{' '}
            {formatDuration(session.elapsedSec)}。答错及自评未掌握题目已自动沉淀至错题本。
          </p>
        </div>

        <div className="quick-actions">
          {wrongIds.length > 0 ? (
            <button className="btn btn-primary" onClick={handleRetryWrong} type="button">
              <Play size={14} />
              <span>重练本轮错题（{wrongIds.length}）</span>
            </button>
          ) : null}
          <button className="btn btn-secondary" onClick={handleRestart} type="button">
            <RotateCw size={14} />
            <span>重新乱序刷一遍</span>
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => {
              clearSession()
              navigate('/')
            }}
            type="button"
          >
            返回控制台
          </button>
        </div>
      </section>

      <section className="metrics-strip">
        <div className="surface metric-tile">
          <div className="metric-head">
            <span>掌握率 / 正确率</span>
            <CheckCircle2 size={14} />
          </div>
          <div className="metric-value mono">{summary.accuracy}%</div>
          <div className="metric-sub">
            正确 {summary.correct} / 已答 {summary.answered}
          </div>
        </div>

        <div className="surface metric-tile">
          <div className="metric-head">
            <span>题型构成</span>
          </div>
          <div className="metric-value mono">
            {summary.objectiveTotal} / {summary.essayTotal}
          </div>
          <div className="metric-sub">客观题 / 简答大题</div>
        </div>

        <div className="surface metric-tile">
          <div className="metric-head">
            <span>错题 / 未答</span>
            <XCircle size={14} />
          </div>
          <div className="metric-value mono">
            {summary.incorrect} / {summary.unanswered}
          </div>
          <div className="metric-sub">可一键发起本轮错题重练</div>
        </div>

        <div className="surface metric-tile">
          <div className="metric-head">
            <span>总用时</span>
            <AlertCircle size={14} />
          </div>
          <div className="metric-value mono">{formatDuration(session.elapsedSec)}</div>
          <div className="metric-sub">共 {summary.total} 题</div>
        </div>
      </section>

      <section className="surface filter-toolbar">
        <div className="segmented" style={{ width: 290 }}>
          <button
            className={filter === 'wrong' ? 'segmented-btn is-active' : 'segmented-btn'}
            onClick={() => setFilter('wrong')}
            type="button"
          >
            错题与未答（{wrongIds.length}）
          </button>
          <button
            className={filter === 'correct' ? 'segmented-btn is-active' : 'segmented-btn'}
            onClick={() => setFilter('correct')}
            type="button"
          >
            已掌握（{summary.correct}）
          </button>
          <button
            className={filter === 'all' ? 'segmented-btn is-active' : 'segmented-btn'}
            onClick={() => setFilter('all')}
            type="button"
          >
            全部（{summary.total}）
          </button>
        </div>
      </section>

      <section className="item-list">
        {filteredItems.length === 0 ? (
          <div className="surface state-box" style={{ width: '100%' }}>
            <h2>该分组下暂无题目</h2>
            <p>
              {filter === 'wrong' ? '本轮全部答对，继续保持。' : '切换上方筛选标签查看其余题目。'}
            </p>
          </div>
        ) : (
          filteredItems.map(({ index, question, answer }) => {
            const isObj = isObjectiveQuestion(question)
            return (
              <article className="surface item-card" key={question.id}>
                <div className="question-meta-row">
                  <div className="question-tags">
                    <span className="tag mono">第 {index} 题</span>
                    <span className={question.type === 'essay' ? 'tag tag-accent' : 'tag'}>
                      {getQuestionTypeLabel(question.type)}
                    </span>
                    <span className="tag">{question.chapterTitle}</span>
                    {question.isAdapted ? <span className="tag tag-missed">联想题目</span> : null}
                  </div>
                  <span
                    className={
                      answer?.isCorrect ? 'tag tag-correct' : 'tag tag-wrong'
                    }
                  >
                    {!answer
                      ? '未作答'
                      : answer.isCorrect
                        ? isObj
                          ? '正确'
                          : '自评已掌握'
                        : isObj
                          ? '错误'
                          : '自评未答全'}
                  </span>
                </div>

                <p className="item-prompt">{question.prompt}</p>

                {isObj && question.options ? (
                  <div className="item-answer-block">
                    <div className="item-answer-meta">
                      <span>
                        标准答案：
                        <strong className="mono" style={{ color: 'var(--correct)' }}>
                          {(question.answerKeys ?? [])
                            .map((k) => formatOptionLabel(question, k))
                            .join(' ')}
                        </strong>
                      </span>
                      <span>
                        你的选择：
                        <strong className="mono">
                          {!answer || answer.isUnknown || !answer.selectedKeys.length
                            ? '未作答'
                            : answer.selectedKeys
                                .map((k) => formatOptionLabel(question, k))
                                .join(' ')}
                        </strong>
                      </span>
                    </div>
                    {question.explanation ? (
                      <p className="explanation-summary">{question.explanation.summary}</p>
                    ) : null}
                    <SourceAttribution
                      examYears={question.examYears}
                      itemKind="objective"
                      source={question.source}
                    />
                  </div>
                ) : question.referenceAnswer ? (
                  <div className="explanation-box">
                    <div
                      className="md-body"
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(question.referenceAnswer) }}
                    />
                    <SourceAttribution
                      examYears={question.examYears}
                      itemKind="essay"
                      source={question.source}
                    />
                  </div>
                ) : null}
              </article>
            )
          })
        )}
      </section>
    </div>
  )
}

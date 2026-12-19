import { useCallback, useEffect, useState } from 'react'
import type { QuestionBank, TermsBank } from '../types'

interface DataState {
  questionBank: QuestionBank | null
  termsBank: TermsBank | null
  loading: boolean
  error: string | null
  reload: () => void
}

export function useDataBanks(): DataState {
  const [questionBank, setQuestionBank] = useState<QuestionBank | null>(null)
  const [termsBank, setTermsBank] = useState<TermsBank | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  const reload = useCallback(() => {
    setAttempt((n) => n + 1)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const base = import.meta.env.BASE_URL || '/'
        const [qRes, tRes] = await Promise.all([
          fetch(`${base}data/question-bank.json`),
          fetch(`${base}data/terms-bank.json`),
        ])
        if (!qRes.ok) {
          throw new Error(`主刷题库加载失败（HTTP ${qRes.status}）`)
        }
        if (!tRes.ok) {
          throw new Error(`名词解释库加载失败（HTTP ${tRes.status}）`)
        }
        const [qJson, tJson] = (await Promise.all([qRes.json(), tRes.json()])) as [
          QuestionBank,
          TermsBank,
        ]
        if (!cancelled) {
          setQuestionBank(qJson)
          setTermsBank(tJson)
          setLoading(false)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : '未知加载错误')
          setLoading(false)
        }
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [attempt])

  return { questionBank, termsBank, loading, error, reload }
}

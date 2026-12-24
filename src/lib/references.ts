export type AttributionItemKind = 'objective' | 'essay' | 'term'

export interface StudyNoteRef {
  title: string
  author: string
  note: string
  url: string
}

export interface PastExamRef {
  term: string
  author: string
  url: string
}

export interface ExamPostRef {
  yearTag: string
  term: string
  author: string
  url: string
}

export const STUDY_NOTES_REFS: StudyNoteRef[] = [
  {
    title: '【考研经验帖】从专业倒数到跨考上岸（附 727 细胞生物学幕布笔记及名词解释）',
    author: 'dudududu',
    note: '参考其整理的 727 细胞生物学幕布笔记及名词解释（vol.2）进行考点核对与采分点补全。',
    url: 'https://www.cc98.org/topic/5850633',
  },
  {
    title: '23 生科院遗传学上岸经验（727 细胞生物学与 830 生物化学备考分享）',
    author: '大麦Barley',
    note: '727 细胞生物学备考脉络与真题规律参考。',
    url: 'https://www.cc98.org/topic/5569927',
  },
  {
    title: '《细胞生物学》考研脉络大纲（2018 浙大 727 重点整理）',
    author: '鲍志炜',
    note: '基于《细胞生物学》第四版整理的章节脉络与 727 重点大纲。',
    url: 'https://www.cc98.org/topic/5067022',
  },
]

export const PAST_EXAM_REFS: PastExamRef[] = [
  { term: '2025-2026 秋冬', author: '小山野原葵等', url: 'https://www.cc98.org/topic/6404993' },
  { term: '2024-2025 秋冬', author: 'Exon', url: 'https://www.cc98.org/topic/6083503' },
  { term: '2024-2025 秋冬', author: '西瓜番茄熊', url: 'https://www.cc98.org/topic/6083572' },
  { term: '2023-2024 秋冬', author: '＿错误', url: 'https://www.cc98.org/topic/5800956' },
  { term: '2023-2024 秋冬', author: 'Qimuzzz', url: 'https://www.cc98.org/topic/5801212' },
  { term: '2022-2023 秋冬', author: 'n_account', url: 'https://www.cc98.org/topic/5533565' },
  { term: '2022-2023 秋冬（平行班）', author: '弹簧振子', url: 'https://www.cc98.org/topic/5533627' },
  { term: '2021-2022 秋冬', author: 'HansWang', url: 'https://www.cc98.org/topic/5233750' },
  { term: '2020-2021 秋冬', author: '分子伴娘', url: 'https://www.cc98.org/topic/5027937' },
  { term: '2020-2021 秋冬', author: 'fx0304', url: 'https://www.cc98.org/topic/5027920' },
  { term: '2019-2020 秋冬', author: 'botu', url: 'https://www.cc98.org/topic/4900154' },
  { term: '2018-2019 秋冬', author: 'nanvir', url: 'https://www.cc98.org/topic/4819890' },
  { term: '2018 夏', author: '二源', url: 'https://www.cc98.org/topic/4778983' },
  { term: '2018 夏', author: 'Enjay', url: 'https://www.cc98.org/topic/4778979' },
  { term: '2017-2018 秋冬', author: '陶唐', url: 'https://www.cc98.org/topic/4749367' },
]

const PRIMARY_EXAM_POST_MAP: Record<string, { term: string; author: string; url: string }> = {
  '25-26': { term: '2025-2026 秋冬', author: '小山野原葵等', url: 'https://www.cc98.org/topic/6404993' },
  '24-25': { term: '2024-2025 秋冬', author: 'Exon', url: 'https://www.cc98.org/topic/6083503' },
  '23-24': { term: '2023-2024 秋冬', author: '＿错误', url: 'https://www.cc98.org/topic/5800956' },
  '22-23': { term: '2022-2023 秋冬', author: 'n_account', url: 'https://www.cc98.org/topic/5533565' },
  '22-23平行班': {
    term: '2022-2023 秋冬（平行班）',
    author: '弹簧振子',
    url: 'https://www.cc98.org/topic/5533627',
  },
  '21-22': { term: '2021-2022 秋冬', author: 'HansWang', url: 'https://www.cc98.org/topic/5233750' },
  '20-21': { term: '2020-2021 秋冬', author: 'fx0304', url: 'https://www.cc98.org/topic/5027920' },
  '19-20': { term: '2019-2020 秋冬', author: 'botu', url: 'https://www.cc98.org/topic/4900154' },
  '18-19': { term: '2018-2019 秋冬', author: 'nanvir', url: 'https://www.cc98.org/topic/4819890' },
  '18夏': { term: '2018 夏', author: '二源', url: 'https://www.cc98.org/topic/4778983' },
  '17-18': { term: '2017-2018 秋冬', author: '陶唐', url: 'https://www.cc98.org/topic/4749367' },
}

const SUMMER_18_ENJAY = {
  term: '2018 夏',
  author: 'Enjay',
  url: 'https://www.cc98.org/topic/4778979',
}

const SUMMER_18_ERYUAN = {
  term: '2018 夏',
  author: '二源',
  url: 'https://www.cc98.org/topic/4778983',
}

function extractCanonicalTermKey(yearTag: string): string | null {
  const cleaned = yearTag.trim()
  if (!cleaned) {
    return null
  }
  if (cleaned.startsWith('22-23平行班')) {
    return '22-23平行班'
  }
  const match = cleaned.match(/^(\d{2}-\d{2}|\d{2}夏)/)
  if (!match) {
    return null
  }
  return match[1]
}

export function getExamPostLinks(
  examYears?: string[],
  itemKind?: AttributionItemKind,
): ExamPostRef[] {
  if (!examYears || examYears.length === 0) {
    return []
  }
  const seen = new Set<string>()
  const result: ExamPostRef[] = []
  const pushRef = (ref: ExamPostRef) => {
    const dedupeKey = `${ref.yearTag}|${ref.url}`
    if (seen.has(dedupeKey)) {
      return
    }
    seen.add(dedupeKey)
    result.push(ref)
  }

  for (const rawTag of examYears) {
    const yearTag = rawTag.trim()
    const key = extractCanonicalTermKey(yearTag)
    if (!key) {
      continue
    }
    if (key === '18夏') {
      if (itemKind === 'objective') {
        pushRef({ yearTag, ...SUMMER_18_ERYUAN })
      } else if (itemKind === 'term') {
        pushRef({ yearTag, ...SUMMER_18_ENJAY })
      } else {
        pushRef({ yearTag: `${yearTag}·Enjay`, ...SUMMER_18_ENJAY })
        pushRef({ yearTag: `${yearTag}·二源`, ...SUMMER_18_ERYUAN })
      }
      continue
    }
    const target = PRIMARY_EXAM_POST_MAP[key]
    if (!target) {
      continue
    }
    pushRef({
      yearTag,
      term: target.term,
      author: target.author,
      url: target.url,
    })
  }
  return result
}

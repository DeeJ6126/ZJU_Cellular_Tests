import { describe, expect, it } from 'vitest'
import { getExamPostLinks } from './references'

const ALL_YEAR_TAGS = [
  '17-18',
  '18-19',
  '18夏',
  '18夏(英文)',
  '19-20',
  '20-21',
  '21-22',
  '22-23',
  '22-23平行班',
  '23-24',
  '24-25',
  '25-26',
  '25-26(结合FasL)',
]

describe('references', () => {
  it('resolves all known exam year tags to valid CC98 post links', () => {
    const links = getExamPostLinks(ALL_YEAR_TAGS, 'objective')
    expect(links).toHaveLength(ALL_YEAR_TAGS.length)
    for (const item of links) {
      expect(item.url).toMatch(/^https:\/\/www\.cc98\.org\/topic\/\d+$/)
      expect(item.author.length).toBeGreaterThan(0)
    }
  })

  it('routes 22-23 parallel class and 20-21 to the exact matching CC98 posts', () => {
    expect(getExamPostLinks(['22-23平行班'], 'essay')).toEqual([
      {
        yearTag: '22-23平行班',
        term: '2022-2023 秋冬（平行班）',
        author: '弹簧振子',
        url: 'https://www.cc98.org/topic/5533627',
      },
    ])
    expect(getExamPostLinks(['22-23'], 'essay')).toEqual([
      {
        yearTag: '22-23',
        term: '2022-2023 秋冬',
        author: 'n_account',
        url: 'https://www.cc98.org/topic/5533565',
      },
    ])
    expect(getExamPostLinks(['20-21'], 'essay')).toEqual([
      {
        yearTag: '20-21',
        term: '2020-2021 秋冬',
        author: 'fx0304',
        url: 'https://www.cc98.org/topic/5027920',
      },
    ])
  })

  it('routes 18夏 by item kind across Enjay and 二源 recall posts', () => {
    expect(getExamPostLinks(['18夏'], 'objective').map((x) => x.url)).toEqual([
      'https://www.cc98.org/topic/4778983',
    ])
    expect(getExamPostLinks(['18夏', '18夏(英文)'], 'term').map((x) => x.url)).toEqual([
      'https://www.cc98.org/topic/4778979',
      'https://www.cc98.org/topic/4778979',
    ])
    expect(getExamPostLinks(['18夏'], 'essay').map((x) => x.url)).toEqual([
      'https://www.cc98.org/topic/4778979',
      'https://www.cc98.org/topic/4778983',
    ])
  })

  it('safely ignores unknown and empty year tags', () => {
    expect(getExamPostLinks(undefined)).toEqual([])
    expect(getExamPostLinks([])).toEqual([])
    expect(getExamPostLinks(['', '   ', '未知年份'])).toEqual([])
  })
})

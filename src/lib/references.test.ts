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
    const links = getExamPostLinks(ALL_YEAR_TAGS)
    expect(links).toHaveLength(ALL_YEAR_TAGS.length)
    for (const item of links) {
      expect(item.url).toMatch(/^https:\/\/www\.cc98\.org\/topic\/\d+$/)
      expect(item.author.length).toBeGreaterThan(0)
    }
  })

  it('safely ignores unknown and empty year tags', () => {
    expect(getExamPostLinks(undefined)).toEqual([])
    expect(getExamPostLinks([])).toEqual([])
    expect(getExamPostLinks(['', '   ', '未知年份'])).toEqual([])
  })
})

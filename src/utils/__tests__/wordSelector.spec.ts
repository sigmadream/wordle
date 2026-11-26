import { afterEach, describe, expect, test, vi } from 'vitest'
import englishWords from '@/englishWords.json'
import { WORD_SIZE } from '@/settings'
import { getWordOfTheDay } from '@/utils/wordSelector'

describe('getWordOfTheDay', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  test('항상 단어 목록에 포함된 유효한 5글자 대문자 단어를 반환함', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-27T00:00:00Z'))

    const word = getWordOfTheDay()

    expect(word).toHaveLength(WORD_SIZE)
    expect(word).toEqual(word.toUpperCase())
    expect(englishWords).toContain(word)
  })

  test('같은 날짜에는 항상 동일한 단어를 반환함', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-27T01:00:00Z'))
    const morningWord = getWordOfTheDay()

    vi.setSystemTime(new Date('2026-11-27T23:59:00Z'))
    const nightWord = getWordOfTheDay()

    expect(morningWord).toEqual(nightWord)
  })

  test('날짜가 하루 지나면 다음 단어를 반환함', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2025-01-01T00:00:00Z'))
    const firstDayWord = getWordOfTheDay()

    vi.setSystemTime(new Date('2025-01-02T00:00:00Z'))
    const secondDayWord = getWordOfTheDay()

    expect(firstDayWord).toEqual(englishWords[0])
    expect(secondDayWord).toEqual(englishWords[1])
  })
})

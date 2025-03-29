import words from '@/englishWords.json'

const BASE_DATE = new Date('2025-01-01')

export function getWordOfTheDay(): string {
    const today = new Date()
    const diffTime = Math.abs(today.getTime() - BASE_DATE.getTime())
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    const wordIndex = diffDays % words.length
    return words[wordIndex]
} 
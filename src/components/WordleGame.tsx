'use client'

import { useSyncExternalStore } from 'react'
import WordleBoard from '@/components/WordleBoard'
import { getWordOfTheDay } from '@/utils/wordSelector'

const emptySubscribe = () => () => {}

export default function WordleGame() {
  const wordOfTheDay = useSyncExternalStore(
    emptySubscribe,
    () => getWordOfTheDay(),
    () => null,
  )

  if (!wordOfTheDay) {
    return null
  }

  return <WordleBoard wordOfTheDay={wordOfTheDay} />
}

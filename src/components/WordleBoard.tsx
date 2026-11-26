'use client'

import { useEffect, useRef, useState } from 'react'
import { DEFEAT_MESSAGE, MAX_COUNT, VICTORY_MESSAGE, WORD_SIZE } from '@/settings'
import englishWords from '@/englishWords.json'
import GuessInput from '@/components/GuessInput'
import GuessView from '@/components/GuessView'
import styles from './WordleBoard.module.css'

interface WordleBoardProps {
  wordOfTheDay: string
}

export default function WordleBoard({ wordOfTheDay }: WordleBoardProps) {
  const [guessesSubmitted, setGuessesSubmitted] = useState<string[]>([])
  const [showAnswer, setShowAnswer] = useState(false)
  const answerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!englishWords.includes(wordOfTheDay)) {
      console.warn(`Invalid wordOfTheDay: "${wordOfTheDay}" is not in the English word list.`)
    }
  }, [wordOfTheDay])

  useEffect(() => {
    function handleKeyPress(event: KeyboardEvent) {
      if (event.key === '?') {
        setShowAnswer(true)
        if (answerTimerRef.current) {
          clearTimeout(answerTimerRef.current)
        }
        answerTimerRef.current = setTimeout(() => {
          setShowAnswer(false)
        }, 2000)
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => {
      window.removeEventListener('keydown', handleKeyPress)
      if (answerTimerRef.current) {
        clearTimeout(answerTimerRef.current)
      }
    }
  }, [])

  const isGameOver =
    guessesSubmitted.length === MAX_COUNT || guessesSubmitted.includes(wordOfTheDay)

  const guessesRemaining = MAX_COUNT - guessesSubmitted.length
  const countOfEmptyGuesses = isGameOver ? guessesRemaining : guessesRemaining - 1

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>WORDLE</h1>
        <p className={styles.subtitle}>
          {WORD_SIZE}글자 영단어를 {MAX_COUNT}번 안에 맞춰보세요.
        </p>
      </header>

      <ul className={styles.boardList}>
        {guessesSubmitted.map((guess, index) => (
          <li key={`${index}-${guess}`} className={styles.boardItem}>
            <GuessView answer={wordOfTheDay} guess={guess} />
          </li>
        ))}
        <li className={styles.boardItem}>
          <GuessInput
            disabled={isGameOver}
            onGuessSubmitted={(guess) => setGuessesSubmitted((prev) => [...prev, guess])}
          />
        </li>
        {Array.from({ length: countOfEmptyGuesses }, (_, index) => (
          <li key={`remaining-guess-${index + 1}`} className={styles.boardItem}>
            <GuessView guess="" />
          </li>
        ))}
      </ul>

      <section className={styles.legend} aria-label="색상 안내">
        <div className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.swatchCorrect}`} aria-hidden="true" />
          <span>글자와 위치 모두 일치</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.swatchAlmost}`} aria-hidden="true" />
          <span>글자는 포함, 위치 다름</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendSwatch} ${styles.swatchIncorrect}`} aria-hidden="true" />
          <span>포함되지 않은 글자</span>
        </div>
      </section>

      <p className={styles.hint}>영문 키보드로 입력 후 Enter를 누르세요.</p>

      {isGameOver && (
        <p className={styles.endOfGameMessage}>
          {guessesSubmitted.includes(wordOfTheDay) ? VICTORY_MESSAGE : DEFEAT_MESSAGE}
        </p>
      )}

      {showAnswer && <p className={styles.answerMessage}>정답: {wordOfTheDay}</p>}
    </main>
  )
}

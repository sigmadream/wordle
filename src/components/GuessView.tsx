import { WORD_SIZE } from '@/settings'
import styles from './GuessView.module.scss'

interface GuessViewProps {
  guess: string
  answer?: string
  className?: string
  isActive?: boolean
}

export default function GuessView({ guess, answer, className, isActive = false }: GuessViewProps) {
  function getFeedback(letterPosition: number): null | 'correct' | 'incorrect' | 'almost' {
    if (!answer) {
      return null
    }

    const letterGuessed = guess[letterPosition]
    const letterExpected = answer[letterPosition]

    if (!answer.includes(letterGuessed)) {
      return 'incorrect'
    }

    return letterExpected === letterGuessed ? 'correct' : 'almost'
  }

  const letters = guess.padEnd(WORD_SIZE, ' ').split('')

  return (
    <ul data-guess-view="" className={className ? `${styles.word} ${className}` : styles.word}>
      {letters.map((letter, index) => {
        const feedback = getFeedback(index)
        const isCurrentCursor = isActive && index === guess.length && guess.length < WORD_SIZE
        const isFilledActive = isActive && index < guess.length

        const classNames = [
          styles.letter,
          answer ? styles.withFlips : '',
          isCurrentCursor ? styles.activeCursor : '',
          isFilledActive ? styles.activeFilled : '',
        ]
          .filter(Boolean)
          .join(' ')

        return (
          <li
            key={`${letter}-${index}`}
            data-letter={letter}
            data-letter-feedback={feedback ?? undefined}
            data-active-cursor={isCurrentCursor ? 'true' : undefined}
            className={classNames}
          >
            {letter}
          </li>
        )
      })}
    </ul>
  )
}

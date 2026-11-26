'use client'

import { useEffect, useRef, useState } from 'react'
import { WORD_SIZE } from '@/settings'
import englishWords from '@/englishWords.json'
import GuessView from '@/components/GuessView'
import styles from './GuessInput.module.css'

interface GuessInputProps {
  disabled?: boolean
  onGuessSubmitted: (guess: string) => void
}

export default function GuessInput({ disabled = false, onGuessSubmitted }: GuessInputProps) {
  const [guessInProgress, setGuessInProgress] = useState('')
  const [hasFailedValidation, setHasFailedValidation] = useState(false)
  const [isCursorPaused, setIsCursorPaused] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (disabled) {
      return
    }

    const focusInput = () => {
      inputRef.current?.focus()
    }

    const handleWindowClick = () => {
      setIsCursorPaused(false)
      focusInput()
    }

    const handleWindowKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsCursorPaused(true)
        return
      }
      setIsCursorPaused(false)
      focusInput()
    }

    focusInput()
    window.addEventListener('click', handleWindowClick)
    window.addEventListener('focus', focusInput)
    window.addEventListener('keydown', handleWindowKeyDown)

    return () => {
      window.removeEventListener('click', handleWindowClick)
      window.removeEventListener('focus', focusInput)
      window.removeEventListener('keydown', handleWindowKeyDown)
    }
  }, [disabled])

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  function handleChange(rawValue: string) {
    setIsCursorPaused(false)
    const formatted = rawValue
      .slice(0, WORD_SIZE)
      .toUpperCase()
      .replace(/[^A-Z]+/gi, '')
    setGuessInProgress(formatted)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setIsCursorPaused(true)
      return
    }

    if (event.key !== 'Enter') {
      return
    }

    if (!englishWords.includes(guessInProgress)) {
      setHasFailedValidation(true)
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
      timerRef.current = setTimeout(() => setHasFailedValidation(false), 500)
      return
    }

    onGuessSubmitted(guessInProgress)
    setGuessInProgress('')
  }

  return (
    <>
      {!disabled && (
        <GuessView
          isActive={!isCursorPaused}
          className={hasFailedValidation ? styles.shake : undefined}
          guess={guessInProgress}
        />
      )}
      <input
        ref={inputRef}
        className={styles.input}
        value={guessInProgress}
        onChange={(event) => handleChange(event.target.value)}
        maxLength={WORD_SIZE}
        disabled={disabled}
        type="text"
        aria-label="오늘의 단어 맞추기!"
        autoFocus
        onBlur={(event) => event.currentTarget.focus()}
        onKeyDown={handleKeyDown}
      />
    </>
  )
}

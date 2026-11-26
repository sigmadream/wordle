import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import WordleBoard from '@/components/WordleBoard'
import { DEFEAT_MESSAGE, MAX_COUNT, VICTORY_MESSAGE, WORD_SIZE } from '@/settings'

describe('WordleBoard', () => {
  const defaultWord = 'TESTS'

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  function renderBoard(wordOfTheDay = defaultWord) {
    const { container } = render(<WordleBoard wordOfTheDay={wordOfTheDay} />)

    const getGuessInput = () =>
      screen.getByRole<HTMLInputElement>('textbox', { name: '오늘의 단어 맞추기!' })

    const playerTypesGuess = (guess: string) => {
      fireEvent.change(getGuessInput(), { target: { value: guess } })
    }

    const playerPressesEnter = () => {
      fireEvent.keyDown(getGuessInput(), { key: 'Enter' })
    }

    const playerTypesAndSubmitsGuess = (guess: string) => {
      playerTypesGuess(guess)
      playerPressesEnter()
    }

    return {
      container,
      getGuessInput,
      playerTypesGuess,
      playerPressesEnter,
      playerTypesAndSubmitsGuess,
    }
  }

  describe('게임 메시지', () => {
    test('사용자가 아직 입력하지 않은 경우 게임 종료 메시지가 표시되지 않음', () => {
      renderBoard()
      expect(screen.queryByText(VICTORY_MESSAGE)).toBeNull()
      expect(screen.queryByText(DEFEAT_MESSAGE)).toBeNull()
    })

    test('사용자의 입력이 일치하면 승리 메시지가 표시됨', () => {
      const { playerTypesAndSubmitsGuess } = renderBoard()
      playerTypesAndSubmitsGuess(defaultWord)
      expect(screen.getByText(VICTORY_MESSAGE)).toBeTruthy()
    })

    test(`${MAX_COUNT - 1}회 오답 입력 시 패배 메시지가 표시되지 않음`, () => {
      const { playerTypesAndSubmitsGuess } = renderBoard()
      for (let i = 0; i < MAX_COUNT - 1; i++) {
        playerTypesAndSubmitsGuess('WRONG')
      }
      expect(screen.queryByText(DEFEAT_MESSAGE)).toBeNull()
    })

    test(`${MAX_COUNT}회 오답 입력 시 패배 메시지가 표시됨`, () => {
      const { playerTypesAndSubmitsGuess } = renderBoard()
      for (let i = 0; i < MAX_COUNT; i++) {
        playerTypesAndSubmitsGuess('WRONG')
      }
      expect(screen.getByText(DEFEAT_MESSAGE)).toBeTruthy()
    })

    test(`마지막(${MAX_COUNT}번째) 시도에서 정답을 맞추면 승리 메시지가 표시됨`, () => {
      const { playerTypesAndSubmitsGuess } = renderBoard()
      for (let i = 0; i < MAX_COUNT - 1; i++) {
        playerTypesAndSubmitsGuess('WRONG')
      }
      playerTypesAndSubmitsGuess(defaultWord)

      expect(screen.getByText(VICTORY_MESSAGE)).toBeTruthy()
      expect(screen.queryByText(DEFEAT_MESSAGE)).toBeNull()
    })
  })

  describe('단어를 정의하는 규칙', () => {
    test.each([
      { wordOfTheDay: 'FLY', reason: '단어는 5자여야 함' },
      { wordOfTheDay: 'tests', reason: '단어는 모두 대문자로 입력해야 함' },
      { wordOfTheDay: 'QWERT', reason: '단어는 리스트에 포함되어야 함' },
    ])('$wordOfTheDay는 $reason으로 유효하지 않으므로 경고가 발생함', ({ wordOfTheDay }) => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      renderBoard(wordOfTheDay)
      expect(warnSpy).toHaveBeenCalled()
    })

    test('포함된 영어 단어인 경우 경고가 표시되지 않음', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      renderBoard('TESTS')
      expect(warnSpy).not.toHaveBeenCalled()
    })
  })

  describe('사용자 입력', () => {
    test('유효한 단어 제출 후 입력창이 초기화됨', () => {
      const { getGuessInput, playerTypesAndSubmitsGuess } = renderBoard()
      playerTypesAndSubmitsGuess('WRONG')
      expect(getGuessInput().value).toEqual('')
    })

    test(`사용자 입력은 ${WORD_SIZE}글자를 넘지 못함`, () => {
      const { playerTypesAndSubmitsGuess } = renderBoard()
      playerTypesAndSubmitsGuess(defaultWord + 'EXTRA')
      expect(screen.getByText(VICTORY_MESSAGE)).toBeTruthy()
    })

    test('단어 리스트에 없는 입력은 제출되지 않음', () => {
      const { container, getGuessInput, playerTypesAndSubmitsGuess } = renderBoard()
      playerTypesAndSubmitsGuess('QWERT')
      expect(container.querySelector('[data-letter-feedback]')).toBeNull()
      expect(getGuessInput().value).toEqual('QWERT')
    })

    test('사용자 입력은 대소문자를 가리지 않음', () => {
      const { playerTypesAndSubmitsGuess } = renderBoard()
      playerTypesAndSubmitsGuess(defaultWord.toLowerCase())
      expect(screen.getByText(VICTORY_MESSAGE)).toBeTruthy()
    })

    test('영문 알파벳 외의 문자는 필터링되어 입력되지 않음', () => {
      const { getGuessInput, playerTypesGuess } = renderBoard()
      playerTypesGuess('H3!RT')
      expect(getGuessInput().value).toEqual('HRT')

      playerTypesGuess('123')
      expect(getGuessInput().value).toEqual('')
    })

    test('사용자 입력 중 초점이 항상 유지됨', () => {
      const { getGuessInput } = renderBoard()
      const input = getGuessInput()
      expect(document.activeElement).toBe(input)
      fireEvent.blur(input)
      expect(document.activeElement).toBe(input)
    })

    test('최대 입력 횟수를 초과하면 입력창이 비활성화됨', () => {
      const { getGuessInput, playerTypesAndSubmitsGuess } = renderBoard()
      const guesses = ['WRONG', 'GUESS', 'HELLO', 'WORLD', 'HAPPY', 'CODER']
      for (const guess of guesses) {
        playerTypesAndSubmitsGuess(guess)
      }
      expect(getGuessInput().disabled).toBe(true)
    })

    test('정답이 입력되면 입력창이 비활성화됨', () => {
      const { getGuessInput, playerTypesAndSubmitsGuess } = renderBoard()
      playerTypesAndSubmitsGuess(defaultWord)
      expect(getGuessInput().disabled).toBe(true)
    })

    test('플레이어가 이전에 수행한 모든 입력이 표시됨', () => {
      const { container, playerTypesAndSubmitsGuess } = renderBoard()
      const guesses = ['WRONG', 'GUESS', 'HELLO', 'WORLD', 'HAPPY', 'CODER']

      for (const guess of guesses) {
        playerTypesAndSubmitsGuess(guess)
      }

      for (const guess of guesses) {
        expect(container.textContent).toContain(guess)
      }
    })

    test('현재 입력 위치에 깜빡이는 커서가 표시되고 입력에 따라 이동함', () => {
      const { container, playerTypesGuess } = renderBoard()
      const getCursorIndex = () => {
        const letters = Array.from(container.querySelectorAll('[data-letter]'))
        return letters.findIndex((el) => el.getAttribute('data-active-cursor') === 'true')
      }

      expect(getCursorIndex()).toBe(0)

      playerTypesGuess('AB')
      expect(getCursorIndex()).toBe(2)

      playerTypesGuess('TESTS')
      expect(getCursorIndex()).toBe(-1)
    })

    test('ESC 키를 누르면 커서 깜빡임이 멈추고 다시 입력하거나 화면을 클릭하면 재개됨', () => {
      const { container, getGuessInput, playerTypesGuess } = renderBoard()
      expect(container.querySelector('[data-active-cursor="true"]')).not.toBeNull()

      fireEvent.keyDown(window, { key: 'Escape' })
      expect(container.querySelector('[data-active-cursor="true"]')).toBeNull()

      fireEvent.click(window)
      expect(container.querySelector('[data-active-cursor="true"]')).not.toBeNull()
      expect(document.activeElement).toBe(getGuessInput())

      fireEvent.keyDown(window, { key: 'Escape' })
      expect(container.querySelector('[data-active-cursor="true"]')).toBeNull()

      playerTypesGuess('A')
      expect(container.querySelector('[data-active-cursor="true"]')).not.toBeNull()
    })

    test('? 키를 누르면 정답이 2초 동안 표시된 뒤 자동으로 사라짐', () => {
      vi.useFakeTimers()
      renderBoard('WORLD')

      expect(screen.queryByText('정답: WORLD')).toBeNull()

      fireEvent.keyDown(window, { key: '?' })
      expect(screen.getByText('정답: WORLD')).toBeTruthy()

      act(() => {
        vi.advanceTimersByTime(2000)
      })
      expect(screen.queryByText('정답: WORLD')).toBeNull()
    })
  })

  describe(`${MAX_COUNT}개의 추측 줄이 항상 유지됨`, () => {
    test(`시작 시 ${MAX_COUNT}개의 줄이 표시됨`, () => {
      const { container } = renderBoard()
      expect(container.querySelectorAll('[data-guess-view]')).toHaveLength(MAX_COUNT)
    })

    test(`승리 후에도 ${MAX_COUNT}개의 줄이 유지됨`, () => {
      const { container, playerTypesAndSubmitsGuess } = renderBoard()
      playerTypesAndSubmitsGuess(defaultWord)
      expect(container.querySelectorAll('[data-guess-view]')).toHaveLength(MAX_COUNT)
    })

    test(`패배 과정 및 종료 후에도 ${MAX_COUNT}개의 줄이 유지됨`, () => {
      const { container, playerTypesAndSubmitsGuess } = renderBoard()
      const guesses = ['WRONG', 'GUESS', 'HELLO', 'WORLD', 'HAPPY', 'CODER']
      for (const guess of guesses) {
        playerTypesAndSubmitsGuess(guess)
        expect(container.querySelectorAll('[data-guess-view]')).toHaveLength(MAX_COUNT)
      }
    })
  })

  describe('사용자에게 힌트/피드백 출력하기', () => {
    test('사용자가 입력을 완료할 때까지 피드백이 표시되지 않음', () => {
      const { container, playerTypesGuess, playerPressesEnter } = renderBoard()

      expect(container.querySelector('[data-letter-feedback]')).toBeNull()

      playerTypesGuess(defaultWord)
      expect(container.querySelector('[data-letter-feedback]')).toBeNull()

      playerPressesEnter()
      expect(container.querySelector('[data-letter-feedback]')).not.toBeNull()
    })

    test("정답이 'WORLD'이고 'WRONG'을 입력한 경우 각 위치별 피드백이 정확히 표시됨", () => {
      const { container, playerTypesAndSubmitsGuess } = renderBoard('WORLD')
      playerTypesAndSubmitsGuess('WRONG')

      const feedbacks = Array.from(container.querySelectorAll('[data-letter]'))
        .slice(0, WORD_SIZE)
        .map((el) => el.getAttribute('data-letter-feedback'))

      expect(feedbacks).toEqual(['correct', 'almost', 'almost', 'incorrect', 'incorrect'])
    })
  })
})

import { mount } from '@vue/test-utils'
import WordleBoard from '@/components/WordleBoard.vue'
import { DEFEAT_MESSAGE, MAX_COUNT, VICTORY_MESSAGE, WORD_SIZE } from '@/settings'
import GuessView from '@/components/GuessView.vue'

describe('WordleBoard', () => {
  const wordOfTheDay = 'TESTS'
  let wrapper: ReturnType<typeof mount>

  beforeEach(() => {
    wrapper = mount(WordleBoard, { props: { wordOfTheDay } })
  })

  async function playerTypesGuess(guess: string) {
    await wrapper.find('input[type=text]').setValue(guess)
  }

  async function playerPressesEnter() {
    await wrapper.find('input[type=text]').trigger('keydown.enter')
  }

  async function playerTypesAndSubmitsGuess(guess: string) {
    const guessInput = wrapper.find('input[type=text]')
    await guessInput.setValue(guess)
    await guessInput.trigger('keydown.enter')
  }

  describe('게임 메시지', () => {
    describe.each(
      Array.from({ length: MAX_COUNT + 1 }, (_, numberOfGuesses) => ({
        numberOfGuesses,
        shouldSeeTheDefeatMessage: numberOfGuesses === MAX_COUNT,
      })),
    )(
      `사용자가 잘못된 입력을 하면 패배 메시지가 표시`,
      ({ numberOfGuesses, shouldSeeTheDefeatMessage }) => {
        test(`${numberOfGuesses} 입력, ${shouldSeeTheDefeatMessage ? '' : 'not'}`, async () => {
          for (let i = 0; i < numberOfGuesses; i++) {
            await playerTypesAndSubmitsGuess('WRONG')
          }
          if (shouldSeeTheDefeatMessage) {
            expect(wrapper.text()).toContain(DEFEAT_MESSAGE)
          } else {
            expect(wrapper.text()).not.toContain(DEFEAT_MESSAGE)
          }
        })
      },
    )

    test('사용자의 입력이 일치하면 승리 메시지가 표시', async () => {
      await playerTypesAndSubmitsGuess(wordOfTheDay)
      expect(wrapper.text()).toContain(VICTORY_MESSAGE)
    })

    test('사용자가 아직 입력을 하지 않은 경우 게임 종료 메시지가 표시되지 않음', async () => {
      expect(wrapper.text()).not.toContain(VICTORY_MESSAGE)
      expect(wrapper.text()).not.toContain(DEFEAT_MESSAGE)
    })
  })

  describe('단어를 정의하는 규칙', () => {
    beforeEach(() => {
      console.warn = vi.fn()
    })

    test.each([
      { wordOfTheDay: 'FLY', reason: '단어는 5자 이상이어야 함' },
      { wordOfTheDay: 'tests', reason: '단어는 모두 대문자로 입력해야 함' },
      { wordOfTheDay: 'QWERT', reason: '단어는 리스트에 포함되어야 함' },
    ])('$wordOfTheDay는 $reason으로 유효하지 않으므로 경고가 발생', async ({ wordOfTheDay }) => {
      mount(WordleBoard, { props: { wordOfTheDay } })
      expect(console.warn).toHaveBeenCalled()
    })

    test('포함된 영어 단어인 경우는 경고가 표시되지 않음', async () => {
      mount(WordleBoard, { props: { wordOfTheDay: 'TESTS' } })
      expect(console.warn).not.toHaveBeenCalled()
    })
  })

  describe('사용자 입력', () => {
    test('입력 후 초기화', async () => {
      await playerTypesAndSubmitsGuess('WRONG')
      expect(wrapper.find<HTMLInputElement>('input[type=text]').element.value).toEqual('')
    })

    test(`사용자 입력은 ${WORD_SIZE} 글자를 넘지 못 함`, async () => {
      await playerTypesAndSubmitsGuess(wordOfTheDay + 'EXTRA')
      expect(wrapper.text()).toContain(VICTORY_MESSAGE)
    })

    test('사용자 입력은 단어 리스트에 포함되어 있어야 함', async () => {
      await playerTypesAndSubmitsGuess('QWERT')
      expect(wrapper.text()).not.toContain(VICTORY_MESSAGE)
      expect(wrapper.text()).not.toContain(DEFEAT_MESSAGE)
    })

    test('사용자 입력은 대소문자를 가리지 않음', async () => {
      await playerTypesAndSubmitsGuess(wordOfTheDay.toLowerCase())
      expect(wrapper.text()).toContain(VICTORY_MESSAGE)
    })

    test('사용자 입력은 문자만 허용됨', async () => {
      await playerTypesAndSubmitsGuess('H3!RT')
      expect(wrapper.find<HTMLInputElement>('input[type=text]').element.value).toEqual('HRT')
    })

    test('사용자 입력중 문자가 아닌 경우 화면에 출력되지 않음', async () => {
      await playerTypesAndSubmitsGuess('1')
      await playerTypesAndSubmitsGuess('12')
      await playerTypesAndSubmitsGuess('123')
      expect(wrapper.find<HTMLInputElement>('input[type=text]').element.value).toEqual('')
    })

    test('사용자 입력중 초점이 항상 유지됨', async () => {
      document.body.innerHTML = `<div id="app"></div>`
      wrapper = mount(WordleBoard, {
        props: { wordOfTheDay },
        attachTo: '#app',
      })
      expect(wrapper.find('input[type=text]').attributes('autofocus')).not.toBeUndefined()
      await wrapper.find('input[type=text]').trigger('blur')
      expect(document.activeElement).toBe(wrapper.find('input[type=text]').element)
    })

    test('최대 입력 횟수를 초과하면 비활성화', async () => {
      const guesses = ['WRONG', 'GUESS', 'HELLO', 'WORLD', 'HAPPY', 'CODER']
      for (const guess of guesses) {
        await playerTypesAndSubmitsGuess(guess)
      }
      expect(wrapper.find('input[type=text]').attributes('disabled')).not.toBeUndefined()
    })

    test('정답이 입력되면 비활성화', async () => {
      await playerTypesAndSubmitsGuess(wordOfTheDay)
      expect(wrapper.find('input[type=text]').attributes('disabled')).not.toBeUndefined()
    })

    test('플레이어가 이전에 수행한 모든 입력이 표시되어야 함', async () => {
      const guesses = ['WRONG', 'GUESS', 'HELLO', 'WORLD', 'HAPPY', 'CODER']

      for (const guess of guesses) {
        await playerTypesAndSubmitsGuess(guess)
      }

      for (const guess of guesses) {
        expect(wrapper.text()).toContain(guess)
      }
    })
  })

  describe(`${MAX_COUNT} 개가 출력되어야 함`, async () => {
    test(`시작 시 ${MAX_COUNT} 개의 입력창이 보여야 함.`, async () => {
      expect(wrapper.findAllComponents(GuessView)).toHaveLength(MAX_COUNT)
    })

    test(`게임에서 승리하면 ${MAX_COUNT} 개의 입력창이 표시되어야 함.`, async () => {
      await playerTypesAndSubmitsGuess(wordOfTheDay)
      expect(wrapper.findAllComponents(GuessView)).toHaveLength(MAX_COUNT)
    })

    test(`게임에서 패배하면 ${MAX_COUNT} 개의 입력창이 표시되어야 함.`, async () => {
      const guesses = ['WRONG', 'GUESS', 'HELLO', 'WORLD', 'HAPPY', 'CODER']
      for (const guess of guesses) {
        await playerTypesAndSubmitsGuess(guess)
        expect(wrapper.findAllComponents(GuessView)).toHaveLength(MAX_COUNT)
      }
    })
  })

  describe('사용자에게 힌트/피드백 출력하기', () => {
    test('사용자가 입력을 완료할 때 까지, 힌트가 표시되지 않음', async () => {
      expect(
        wrapper.find('[data-letter-feedback]').exists(),
        '사용자가 입력하기 전에 피드백이 렌더링됨',
      ).toBe(false)

      await playerTypesGuess(wordOfTheDay)
      expect(
        wrapper.find('[data-letter-feedback]').exists(),
        '사용자가 입력하기 전에 피드백이 렌더링됨',
      ).toBe(false)

      await playerPressesEnter()
      expect(
        wrapper.find('[data-letter-feedback]').exists(),
        '사용자가 입력을 완료후에 피드백이 렌더링됨',
      ).toBe(true)
    })

    describe.each([
      {
        position: 0,
        expectedFeedback: 'correct',
        reason: "W는 'WORLD'와 'WRONG'의 첫 글자",
      },
      {
        position: 1,
        expectedFeedback: 'almost',
        reason: "R은 두 단어 모두에 존재하지만 'WORLD'의 '2' 위치에 있음",
      },
      {
        position: 2,
        expectedFeedback: 'almost',
        reason: "O는 두 단어 모두에 존재하지만 'WORLD'의 '1' 위치에 있음",
      },
      {
        position: 3,
        expectedFeedback: 'incorrect',
        reason: "'WORLD'에 N이 존재하지 않음",
      },
      {
        position: 4,
        expectedFeedback: 'incorrect',
        reason: "G가 'WORLD'에 존재하지 않음",
      },
    ])(
      "오늘의 단어가 'WORLD'이고 플레이어가 'WRONG'을 입력한 경우",
      ({ position, expectedFeedback, reason }) => {
        const wordOfTheDay = 'WORLD'
        const playerGuess = 'WRONG'
        test(`'${playerGuess[position]}' (index: ${position}) '${expectedFeedback}' '${reason}'`, async () => {
          wrapper = mount(WordleBoard, { propsData: { wordOfTheDay } })
          await playerTypesAndSubmitsGuess(playerGuess)
          const actualFeedback = wrapper
            .findAll('[data-letter]')
            .at(position)
            ?.attributes('data-letter-feedback')
          expect(actualFeedback).toEqual(expectedFeedback)
        })
      },
    )
  })
})

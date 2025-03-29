<script setup lang="ts">
import { DEFEAT_MESSAGE, MAX_COUNT, VICTORY_MESSAGE } from '@/settings'
import { computed, ref, onMounted, onUnmounted } from 'vue'
import englishWords from '@/englishWords.json'
import GuessInput from '@/components/GuessInput.vue'
import GuessView from '@/components/GuessView.vue'

const props = defineProps({
  wordOfTheDay: {
    type: String,
    required: true,
    validator: (wordGiven: string) => englishWords.includes(wordGiven),
  },
})

const guessesSubmitted = ref<string[]>([])
const showAnswer = ref(false)

const isGameOver = computed(
  () =>
    guessesSubmitted.value.length === MAX_COUNT ||
    guessesSubmitted.value.includes(props.wordOfTheDay),
)
const countOfEmptyGuesses = computed(() => {
  const guessesRemaining = MAX_COUNT - guessesSubmitted.value.length
  return isGameOver.value ? guessesRemaining : guessesRemaining - 1
})

function handleKeyPress(event: KeyboardEvent) {
  if (event.key === '?') {
    showAnswer.value = true
    setTimeout(() => {
      showAnswer.value = false
    }, 2000) // 2초 동안만 정답을 보여줌
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyPress)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyPress)
})
</script>

<template>
  <main>
    <ul>
      <li v-for="(guess, index) in guessesSubmitted" :key="`${index}-${guess}`">
        <guess-view :answer="wordOfTheDay" :guess="guess" />
      </li>
      <li>
        <guess-input
          :disabled="isGameOver"
          @guess-submitted="(guess) => guessesSubmitted.push(guess)"
        />
      </li>
      <li v-for="i in countOfEmptyGuesses" :key="`remaining-guess-${i}`">
        <guess-view guess="" />
      </li>
    </ul>

    <p
      v-if="isGameOver"
      class="end-of-game-message"
      v-text="guessesSubmitted.includes(wordOfTheDay) ? VICTORY_MESSAGE : DEFEAT_MESSAGE"
    />

    <p v-if="showAnswer" class="answer-message">
      정답: {{ wordOfTheDay }}
    </p>
  </main>
</template>

<style scoped>
main {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 3rem;
}

.end-of-game-message {
  font-size: 3rem;
  animation: end-of-game-message-animation 700ms forwards;
  white-space: nowrap;
  text-align: center;
}

.answer-message {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-size: 2rem;
  z-index: 1000;
  animation: fade-in-out 2s forwards;
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

li {
  margin-bottom: 0.25rem;
}

@keyframes end-of-game-message-animation {
  0% {
    opacity: 0;
    transform: rotateZ(0);
  }
  100% {
    opacity: 1;
    transform: translateY(2rem);
  }
}

@keyframes fade-in-out {
  0% {
    opacity: 0;
  }
  20% {
    opacity: 1;
  }
  80% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
</style>

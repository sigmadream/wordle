<script setup lang="ts">
import WordleBoard from '@/components/WordleBoard.vue'
import { getWordOfTheDay } from '@/utils/wordSelector'

const wordOfTheDay = getWordOfTheDay()
</script>

<template>
  <wordle-board :word-of-the-day="wordOfTheDay" />
</template>

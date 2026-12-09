import assert from 'node:assert/strict'
import { test } from 'node:test'
import { quizReactionState } from '../src/lib/quizReaction.ts'

test('정답을 고르면 점프와 반짝임을 보이고 기존 톤의 응원 문구를 고른다', () => {
  assert.deepEqual(quizReactionState(1, 1, null, false), {
    mood: 'happy',
    message: '맞았어요! 야호!',
    motion: 'jump',
    stage: 'answered',
  })
})

test('오답을 고르면 고개 숙임 반응과 다정한 문구를 고른다', () => {
  assert.deepEqual(quizReactionState(0, 1, null, false), {
    mood: 'sad',
    message: '아쉬워요, 괜찮아요!',
    motion: 'droop',
    stage: 'answered',
  })
})

test('쉬운 문제에서 첫 오답으로 힌트를 본 상태도 아쉬운 반응을 고른다', () => {
  assert.deepEqual(quizReactionState(null, 1, 0, false), {
    mood: 'sad',
    message: '아쉬워요, 괜찮아요!',
    motion: 'droop',
    stage: 'hint',
  })
})

test('움직임 줄이기에서는 같은 반응 문구를 유지하고 모션 없이 보여준다', () => {
  const result = quizReactionState(1, 1, null, true)
  assert.equal(result.mood, 'happy')
  assert.equal(result.message, '맞았어요! 야호!')
  assert.equal(result.motion, 'static')
})

test('일반 퀴즈는 힌트 뒤 최종 답 상태를 구분해 같은 오답 반응을 다시 시작할 수 있다', () => {
  const hint = quizReactionState(null, 1, 0, false)
  const answered = quizReactionState(2, 1, 0, false)
  assert.equal(hint.mood, answered.mood)
  assert.notEqual(hint.stage, answered.stage)
})

test('답을 고르기 전에는 캐릭터가 차분한 상태다', () => {
  assert.deepEqual(quizReactionState(null, 1, null, false), {
    mood: 'idle',
    message: '천천히 생각해 봐요!',
    motion: 'none',
    stage: 'waiting',
  })
})

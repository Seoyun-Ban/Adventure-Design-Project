import assert from 'node:assert/strict'
import { test } from 'node:test'
import { normalizeTextSize } from '../src/lib/textSize.ts'

test('저장된 세 가지 글자 크기를 그대로 사용한다', () => {
  assert.equal(normalizeTextSize('small'), 'small')
  assert.equal(normalizeTextSize('normal'), 'normal')
  assert.equal(normalizeTextSize('large'), 'large')
})

test('글자 크기가 없는 예전 데이터와 알 수 없는 값은 기본 크기로 처리한다', () => {
  assert.equal(normalizeTextSize(undefined), 'normal')
  assert.equal(normalizeTextSize('extra-large'), 'normal')
})

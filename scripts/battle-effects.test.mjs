import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const battle = await readFile(new URL('../src/screens/BattleScreen.tsx', import.meta.url), 'utf8')
const quiz = await readFile(new URL('../src/screens/QuizScreen.tsx', import.meta.url), 'utf8')
const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8')

test('양쪽 피격 경로에서 이미 계산된 피해와 막음 상태를 공통 FX로 전달한다', () => {
  assert.match(battle, /showHit\('enemy', damage, enemyGuardRef\.current > 0\)/)
  assert.match(battle, /showHit\('me', action\.damage, guardRef\.current > 0\)/)
  assert.match(battle, /showHit\('me', damage, guardRef\.current > 0\)/)
  assert.match(battle, /setFx\(\{ id: \+\+fxId\.current, side, damage, blocked \}\)/)
})

test('일반 피격은 흔들리고, 방어 성공은 흔들림 없이 방패·문구·파란 피해 숫자를 표시한다', () => {
  assert.match(battle, /setHit\(blocked \? null : side\)/)
  assert.match(battle, /fx\?\.side === 'enemy' && <HitFx key=\{fx\.id\} fx=\{fx\} \/>/)
  assert.match(battle, /fx\?\.side === 'me' && <HitFx key=\{fx\.id\} fx=\{fx\} \/>/)
  assert.match(battle, /\{fx\.blocked && \(/)
  assert.match(battle, /\{fx\.blocked && <em>막았다!<\/em>\}/)
  assert.match(battle, /<strong>-\{fx\.damage\}<\/strong>/)
  assert.match(css, /\.fighter\.hit \.fighter-avatar\s*\{\s*animation: hit-shake/)
  assert.match(css, /\.hit-fx\.blocked strong\s*\{\s*color: #2f6fb0/)
  assert.match(css, /\.hit-fx-shield\s*\{[\s\S]*?animation: fx-shield/)
})

test('퀴즈에는 피해 숫자 표시 규칙이 없어 대결 화면의 기존 -0 포함 표시 규칙을 유지한다', () => {
  assert.doesNotMatch(quiz, /HitFx|hit-fx|방패/)
  assert.match(battle, /<strong>-\{fx\.damage\}<\/strong>/)
})

test('움직임 줄이기에서는 흔들림을 약하게 하고 피해·방어 FX를 이동 없이 표시한다', () => {
  const reducedStart = css.indexOf('/* 움직임 줄이기: 흔들림은 아주 작게, 숫자는 떠오르지 않고 제자리에서 나타났다 사라진다 */')
  assert.notEqual(reducedStart, -1)
  const reduced = css.slice(reducedStart, css.indexOf('.shelf-book {', reducedStart))
  assert.match(reduced, /@media \(prefers-reduced-motion: reduce\)/)
  assert.match(reduced, /animation: hit-nudge 0\.4s ease/)
  assert.match(reduced, /animation: fx-fade 1\.1s ease-out both/)
  const fadeStart = reduced.indexOf('@keyframes fx-fade')
  const fadeEnd = reduced.indexOf('@keyframes hit-shake', fadeStart)
  const fade = reduced.slice(fadeStart, fadeEnd)
  assert.doesNotMatch(fade, /transform:|translate/)
})

test('연속 타격·대결 종료·화면 이탈 시 기존 FX와 예약 타이머를 정리한다', () => {
  assert.match(battle, /useEffect\(\(\) => \(\) => timers\.current\.forEach\(\(timer\) => window\.clearTimeout\(timer\)\), \[\]\)/)
  assert.match(battle, /function enemyTurn\(\)\s*\{\s*setHit\(null\)\s*setFx\(null\)/)
  assert.match(battle, /timers\.current\.forEach\(\(timer\) => window\.clearTimeout\(timer\)\)/)
  assert.match(battle, /later\(\(\) => \{\s*setHit\(null\)\s*setFx\(null\)\s*setResult/)
})

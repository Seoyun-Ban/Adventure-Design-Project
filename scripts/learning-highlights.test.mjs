import assert from 'node:assert/strict'
import { test } from 'node:test'
import { GLOSSARY } from '../src/data/glossary.ts'
import { learningHighlights } from '../src/data/learningHighlights.ts'
import { annotate, findWordMatches } from '../src/lib/glossary.ts'
import { applyLearningHighlights } from '../src/lib/learningHighlights.ts'
import { readContents } from './lib/readContents.mjs'

const allText = (place, level) =>
  [place[level].intro, place.didYouKnow, ...place[level].paragraphs, place.remember].join('\n')

test('강조 목록의 모든 낱말이 해당 학습 문단에 실제로 있다', async () => {
  const contents = await readContents()
  assert.deepEqual(Object.keys(learningHighlights).sort(), Object.keys(contents).sort())
  for (const [placeId, levels] of Object.entries(learningHighlights)) {
    for (const level of ['쉬움', '보통', '어려움']) {
      const text = contents[placeId][level]
      const candidates = [...levels[level].intro, ...levels[level].detail.flat()]
      assert.equal(levels[level].detail.length, text.paragraphs.length, `${placeId} ${level}: 문단 수 불일치`)
      for (const candidate of levels[level].intro) {
        assert.ok(text.intro.includes(candidate), `${placeId} ${level} 소개: '${candidate}'가 없음`)
      }
      levels[level].detail.forEach((words, index) => {
        for (const candidate of words) {
          assert.ok(
            text.paragraphs[index].includes(candidate),
            `${placeId} ${level} 자세히 ${index + 1}: '${candidate}'가 없음`,
          )
        }
      })

      // 낱말 풀이가 한 번이라도 붙는 낱말은 같은 문단의 굵게 후보에서도 제외한다.
      for (const candidate of candidates) {
        for (const entry of GLOSSARY) {
          const locations = findWordMatches(allText(contents[placeId], level), entry.word)
          const candidateAt = allText(contents[placeId], level).indexOf(candidate)
          if (locations.some((at) => at < candidateAt + candidate.length && at + entry.word.length > candidateAt)) {
            assert.fail(`${placeId} ${level}: '${candidate}'가 낱말 풀이 '${entry.word}'와 겹침`)
          }
        }
      }
    }
  }
})

test('강조와 낱말 풀이 조각을 이어 붙이면 원문과 같다', async () => {
  const contents = await readContents()
  for (const [placeId, levels] of Object.entries(learningHighlights)) {
    for (const level of ['쉬움', '보통', '어려움']) {
      const source = contents[placeId][level]
      const paragraphs = [source.intro, ...source.paragraphs]
      const glossed = annotate(paragraphs)
      assert.equal(levels[level].detail.length, source.paragraphs.length, `${placeId} ${level}: 문단 수 불일치`)
      paragraphs.forEach((text, index) => {
        const candidates = index === 0 ? levels[level].intro : levels[level].detail[index - 1] ?? []
        const result = applyLearningHighlights(text, glossed[index], candidates)
        assert.equal(result.map((part) => part.text).join(''), text, `${placeId} ${level} 문단 ${index + 1}`)
      })
    }
  }
})

test('강조 구간이 낱말 풀이 조각 경계에 걸려도 풀이 조각을 보존하며 나눈다', () => {
  const entry = { word: '중심', hanja: '中心', meaning: '가운데' }
  const text = '한양의 중심 거리'
  const glossed = annotate([text], [entry])[0]
  const result = applyLearningHighlights(text, glossed, ['한양의 중심 거리'])
  assert.deepEqual(result.map(({ text: part, bold, entry: glossaryEntry }) => [part, !!bold, !!glossaryEntry]), [
    ['한양의 ', true, false],
    ['중심', false, true],
    [' 거리', true, false],
  ])
  assert.equal(result.map((part) => part.text).join(''), text)
})

test('같은 낱말이 반복되면 첫 번째 등장만 굵게 표시한다', () => {
  const text = '집현전에서 공부하고, 다시 집현전을 찾았어요.'
  const result = applyLearningHighlights(text, annotate([text])[0], ['집현전'])
  assert.deepEqual(result.filter((part) => part.bold).map((part) => part.text).join(''), '집현전')
  assert.equal(result.filter((part) => part.bold).length, 1)
  assert.equal(result.map((part) => part.text).join(''), text)
})

test('굵게와 점선 밑줄이 함께 있어도 낱말 풀이 버튼 정보를 보존한다', () => {
  const entry = { word: '중심', hanja: '中心', meaning: '가운데' }
  const text = '한양의 중심 거리'
  const result = applyLearningHighlights(text, annotate([text], [entry])[0], ['한양의 중심 거리'])
  const glossaryPart = result.find((part) => part.entry)
  assert.equal(glossaryPart?.text, '중심')
  assert.equal(glossaryPart?.entry, entry)
  assert.equal(glossaryPart?.bold, undefined)
  assert.ok(result.some((part) => part.bold), '밑줄 밖의 강조 부분이 없음')
})

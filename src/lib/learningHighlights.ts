import type { GlossarySegment } from './glossary'

/** 강조 구간을 기존 낱말 풀이 조각에 겹쳐서 분리한다. 낱말 풀이 조각 자체는 굵게 하지 않는다. */
export function applyLearningHighlights(
  text: string,
  glossarySegments: GlossarySegment[],
  candidates: string[],
): GlossarySegment[] {
  const ranges: { start: number; end: number }[] = []
  for (const candidate of candidates) {
    const start = text.indexOf(candidate)
    if (start >= 0) ranges.push({ start, end: start + candidate.length })
  }

  const result: GlossarySegment[] = []
  let offset = 0
  for (const segment of glossarySegments) {
    const end = offset + segment.text.length
    const cuts = new Set([offset, end])
    for (const range of ranges) {
      if (range.start > offset && range.start < end) cuts.add(range.start)
      if (range.end > offset && range.end < end) cuts.add(range.end)
    }
    const points = [...cuts].sort((a, b) => a - b)
    for (let index = 0; index < points.length - 1; index += 1) {
      const start = points[index]
      const stop = points[index + 1]
      const bold = !segment.entry && ranges.some((range) => start < range.end && stop > range.start)
      result.push({
        text: segment.text.slice(start - offset, stop - offset),
        ...(segment.entry ? { entry: segment.entry } : {}),
        ...(bold ? { bold: true } : {}),
      })
    }
    offset = end
  }
  return result
}

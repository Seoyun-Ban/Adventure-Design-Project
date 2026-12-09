import type { TextSize } from '../types'

/** 예전 저장 데이터나 알 수 없는 값은 기본 글자 크기로 처리한다. */
export function normalizeTextSize(value: unknown): TextSize {
  return value === 'small' || value === 'large' || value === 'normal' ? value : 'normal'
}

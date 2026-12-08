import { useState } from 'react'
import { ActionButton } from './ActionButton'
import type { Difficulty } from '../types'

const OPTIONS: { value: Difficulty; title: string; description: string }[] = [
  { value: '쉬움', title: '쉬움', description: '짧은 문장과 쉬운 낱말로 읽어요. 초등학생에게 추천해요.' },
  { value: '보통', title: '보통', description: '중요한 연도와 인물을 함께 알아봐요.' },
  { value: '어려움', title: '어려움', description: '배경과 의미까지 깊이 있게 읽어요.' },
]

export function InitialDifficultyPicker({
  initial,
  onComplete,
}: {
  initial: Difficulty
  onComplete: (difficulty: Difficulty) => void
}) {
  const [difficulty, setDifficulty] = useState(initial)

  return (
    <main className="screen onboarding-screen initial-difficulty-screen">
      <div className="onboarding-steps" aria-label="튜토리얼 완료">
        <span className="done" />
        <span className="done" />
      </div>
      <header className="onboarding-head">
        <h1>학습 단계를 골라요</h1>
        <p>튜토리얼을 마쳤어요. 나에게 맞는 읽기 단계를 선택해 주세요. 나중에 설정에서 바꿀 수 있어요.</p>
      </header>
      <section className="onboarding-panel initial-difficulty-options">
        {OPTIONS.map((option) => (
          <button
            type="button"
            key={option.value}
            className={`level-card ${difficulty === option.value ? 'active' : ''}`}
            onClick={() => setDifficulty(option.value)}
            aria-pressed={difficulty === option.value}
          >
            <strong>{option.title}</strong>
            <span>{option.description}</span>
          </button>
        ))}
      </section>
      <div className="onboarding-actions">
        <ActionButton onClick={() => onComplete(difficulty)}>탐험 시작하기</ActionButton>
      </div>
    </main>
  )
}

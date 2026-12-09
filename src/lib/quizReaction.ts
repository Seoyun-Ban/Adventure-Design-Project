export type QuizReactionMood = 'idle' | 'happy' | 'sad'
export type QuizReactionMotion = 'none' | 'jump' | 'droop' | 'static'
export type QuizReactionStage = 'waiting' | 'hint' | 'answered'

export type QuizReaction = {
  mood: QuizReactionMood
  message: string
  motion: QuizReactionMotion
  stage: QuizReactionStage
}

/** 답 상태를 화면 반응으로 바꾼다. 채점·점수·퀴즈 진행에는 관여하지 않는다. */
export function quizReactionState(
  selected: number | null,
  answer: number,
  wrongPick: number | null,
  reducedMotion: boolean,
): QuizReaction {
  const mood: QuizReactionMood =
    selected !== null ? (selected === answer ? 'happy' : 'sad') : wrongPick !== null ? 'sad' : 'idle'
  const stage: QuizReactionStage = selected !== null ? 'answered' : wrongPick !== null ? 'hint' : 'waiting'
  const motion: QuizReactionMotion = reducedMotion
    ? 'static'
    : mood === 'happy'
      ? 'jump'
      : mood === 'sad'
        ? 'droop'
        : 'none'
  const message =
    mood === 'happy' ? '맞았어요! 야호!' : mood === 'sad' ? '아쉬워요, 괜찮아요!' : '천천히 생각해 봐요!'
  return { mood, message, motion, stage }
}

import { useEffect, useState } from 'react'
import { Icon } from '../components/Icon'
import { ActionButton } from '../components/ActionButton'
import { Avatar } from '../components/Avatar'
import { CharacterAvatar } from '../components/CharacterAvatar'
import { FacePhotoField } from '../components/FacePhotoField'
import { LookFields, OptionRow } from '../components/OptionRow'
import { skinTones } from '../data/avatar'
import { clearBoot, patchResume, peekBoot } from '../lib/resume'
import type { AvatarLook, Difficulty, Equipped } from '../types'

// 처음 이용할 때 한 번 거치는 설정 화면
// 1) 닉네임·성별·머리 모양  2) 얼굴 등록 (학습 단계는 첫 체험 뒤에 고른다)

/**
 * SVG 캐릭터용 체형·머리·피부색 선택을 보여줄지.
 * 그림 캐릭터는 성별과 머리 모양(characterStyles)만 반영되므로 꺼 둔다.
 * 체형·피부색별 그림이 생기면 true로 바꾸고, CharacterAvatar가 그 선택을 쓰도록 고치면 된다.
 * true로 바꾸면 지금은 미리보기가 선택이 반영되는 SVG 캐릭터로 나온다.
 */
const SHOW_DETAILED_LOOK = false
export function OnboardingScreen({
  initial,
  equipped,
  onDone,
}: {
  initial: { nickname: string; look: AvatarLook; faceImage?: string; defaultDifficulty: Difficulty }
  equipped: Equipped
  onDone: (result: {
    nickname: string
    look: AvatarLook
    faceImage?: string
  }) => void
}) {
  // 페이지가 새로 불러와진 직후에는 하던 단계와 고른 내용을 되살린다 (lib/resume.ts)
  const [restored] = useState(() => peekBoot('onboarding'))
  useEffect(() => clearBoot('onboarding'), [])
  // 이어하기 기록이 이전 버전의 난이도 단계(2)라면 얼굴 단계에서 마무리하도록 옮긴다.
  const [step, setStep] = useState(Math.min(restored?.step ?? 0, 1))
  const [nickname, setNickname] = useState(restored?.nickname ?? initial.nickname)
  const [look, setLook] = useState<AvatarLook>(restored?.look ?? initial.look)
  const [faceImage, setFaceImage] = useState<string | undefined>(
    restored ? restored.faceImage : initial.faceImage,
  )
  // 예전 온보딩 이어하기 저장 모양을 유지한다. 실제 선택은 튜토리얼 뒤에 받는다.
  const difficulty = restored?.difficulty ?? initial.defaultDifficulty
  // 하던 단계와 고른 내용을 적어 둔다
  useEffect(() => {
    patchResume({ onboarding: { step, nickname, look, faceImage, difficulty } })
  }, [step, nickname, look, faceImage, difficulty])

  const titles = ['나만의 탐험가 만들기', '얼굴 등록하기']
  const subtitles = [
    '역사 여행을 함께할 아바타의 모습을 골라주세요.',
    '찍은 얼굴은 학습 영상 속 역사 현장에 함께 등장해요.',
  ]

  function next() {
    if (step < 1) setStep(step + 1)
    else onDone({ nickname: nickname.trim() || '작은 탐험가', look, faceImage })
  }

  return (
    <main className="screen onboarding-screen">
      <div className="onboarding-steps" aria-label={`${step + 1} / 2 단계`}>
        {[0, 1].map((index) => (
          <span key={index} className={index <= step ? 'done' : ''} />
        ))}
      </div>
      <header className="onboarding-head">
        <h1>{titles[step]}</h1>
        <p>{subtitles[step]}</p>
      </header>

      <div className="onboarding-preview">
        {SHOW_DETAILED_LOOK ? (
          <Avatar look={look} equipped={step === 0 ? {} : equipped} />
        ) : (
          <CharacterAvatar look={look} equipped={step === 0 ? {} : equipped} label="내 아바타 미리보기" />
        )}
      </div>

      {step === 0 && (
        <section className="onboarding-panel">
          <label className="field">
            <span>닉네임</span>
            <input
              value={nickname}
              maxLength={10}
              onChange={(event) => setNickname(event.target.value)}
              placeholder="작은 탐험가"
            />
          </label>
          <LookFields look={look} onChange={setLook} />
          {SHOW_DETAILED_LOOK && (
            <>
              <OptionRow
                label="체형"
                options={['마름', '보통', '튼튼'] as const}
                value={look.body}
                onChange={(body) => setLook({ ...look, body })}
              />
              <OptionRow
                label="머리"
                options={['짧은 머리', '긴 머리', '상투·쪽머리'] as const}
                value={look.hair}
                onChange={(hair) => setLook({ ...look, hair })}
              />
              <div className="option-row">
                <span>피부색</span>
                <div className="skin-options">
                  {skinTones.map((tone) => (
                    <button
                      type="button"
                      key={tone}
                      className={look.skin === tone ? 'active' : ''}
                      style={{ background: tone }}
                      onClick={() => setLook({ ...look, skin: tone })}
                      aria-label={`피부색 ${tone}`}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {step === 1 && (
        <section className="onboarding-panel face-panel">
          <FacePhotoField faceImage={faceImage} onChange={setFaceImage} />
        </section>
      )}
      <div className="onboarding-actions">
        {step > 0 && (
          <ActionButton variant="ghost" onClick={() => setStep(step - 1)}>
            이전
          </ActionButton>
        )}
        <ActionButton onClick={next}>
          {step === 1 ? '튜토리얼 시작하기' : '다음'}{' '}
          <Icon name="chevron" size={18} />
        </ActionButton>
      </div>
    </main>
  )
}

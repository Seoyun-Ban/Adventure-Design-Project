import { useState } from 'react'
import { Icon } from '../components/Icon'
import { ActionButton } from '../components/ActionButton'
import { SubpageHeader } from '../components/SubpageHeader'
import type { Difficulty, TextSize } from '../types'

const TEXT_SIZES: [TextSize, string][] = [
  ['small', '작게'],
  ['normal', '보통'],
  ['large', '크게'],
]

// 설정 (내 정보 탭 오른쪽 위 톱니바퀴): 학습 단계, 알림, 개인정보 고치기, 계정
export function SettingsScreen({
  loggedIn,
  nickname,
  email,
  difficulty,
  pushEnabled,
  textSize,
  onTextSizeChange,
  onDifficultyChange,
  onPushChange,
  onReset,
  onEditProfile,
  onBack,
  onLogin,
  onLogout,
}: {
  loggedIn: boolean
  nickname: string
  email?: string
  difficulty: Difficulty
  pushEnabled: boolean
  textSize: TextSize
  onTextSizeChange: (size: TextSize) => void
  onDifficultyChange: (difficulty: Difficulty) => void
  onPushChange: (enabled: boolean) => void
  /** 처음부터 다시 시작하기: 학습 기록·아바타를 처음 상태로 돌리고 로그인 화면부터 다시 */
  onReset: () => void
  /** 개인정보 고치기 화면 열기 (닉네임, 성별, 머리 모양, 얼굴 사진) */
  onEditProfile: () => void
  onBack: () => void
  onLogin: () => void
  onLogout: () => void
}) {
  const [confirmReset, setConfirmReset] = useState(false)
  return (
    <section className="utility-screen settings-screen">
      <SubpageHeader title="설정" subtitle="나에게 맞는 학습 환경" onBack={onBack} />
      <div className="settings-group">
        <div className="settings-group-title">
          <span>학습 설정</span>
          <small>기본으로 사용할 단계를 골라주세요.</small>
        </div>
        <div className="settings-row difficulty-setting">
          <div>
            <strong>기본 학습 단계</strong>
            <span>학습 화면에서 언제든 바꿀 수 있어요.</span>
          </div>
          <div className="settings-segments">
            {(['쉬움', '보통', '어려움'] as Difficulty[]).map((item) => (
              <button
                type="button"
                key={item}
                className={difficulty === item ? 'active' : ''}
                onClick={() => onDifficultyChange(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="settings-row difficulty-setting">
          <div>
            <strong>글자 크기</strong>
            <span>학습 글과 퀴즈의 글자 크기예요.</span>
          </div>
          <div className="settings-segments">
            {TEXT_SIZES.map(([size, label]) => (
              <button
                type="button"
                key={size}
                className={textSize === size ? 'active' : ''}
                aria-pressed={textSize === size}
                onClick={() => onTextSizeChange(size)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="settings-group">
        <div className="settings-group-title">
          <span>알림</span>
          <small>주변의 역사를 놓치지 않도록 알려드려요.</small>
        </div>
        <div className="settings-row push-setting">
          <span className="settings-icon">
            <Icon name="bell" size={20} />
          </span>
          <div>
            <strong>푸시 알림</strong>
            <span>{pushEnabled ? '근처의 학습 장소를 알려드려요.' : '모든 알림이 꺼져 있어요.'}</span>
          </div>
          <button
            type="button"
            className={`settings-toggle ${pushEnabled ? 'on' : ''}`}
            onClick={() => onPushChange(!pushEnabled)}
            aria-pressed={pushEnabled}
          >
            <span />
          </button>
        </div>
      </div>
      <div className="settings-group">
        <div className="settings-group-title">
          <span>개인정보</span>
          <small>닉네임, 성별, 머리 모양, 얼굴 사진을 바꿀 수 있어요.</small>
        </div>
        <button type="button" className="settings-row push-setting" onClick={onEditProfile}>
          <span className="settings-icon">
            <Icon name="edit" size={20} />
          </span>
          <div>
            <strong>개인정보 고치기</strong>
            <span>지금 닉네임: {nickname}</span>
          </div>
          <Icon name="chevron" size={18} />
        </button>
      </div>
      <div className="account-card">
        <div className="settings-icon account">
          <Icon name="user" size={21} />
        </div>
        <div>
          <strong>{loggedIn ? nickname : '로그인하지 않음'}</strong>
          <span className="break-anywhere">
            {loggedIn ? email || '간편 로그인 계정' : '로그인하면 지금까지의 기록이 계정에 저장돼요.'}
          </span>
        </div>
      </div>
      <ActionButton variant={loggedIn ? 'ghost' : 'primary'} onClick={loggedIn ? onLogout : onLogin}>
        {loggedIn ? '로그아웃' : '로그인'}
      </ActionButton>
      <ActionButton variant="ghost" onClick={() => setConfirmReset(true)}>
        처음부터 다시 시작하기
      </ActionButton>
      <p className="app-version">역사 한걸음 · 버전 1.0.0</p>
      {confirmReset && (
        <div className="modal-layer" onClick={() => setConfirmReset(false)}>
          <section
            className="confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="reset-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="reset-title">처음부터 다시 시작할까요?</h2>
            <p>학습 기록과 아바타가 처음 상태로 돌아가고, 처음 화면부터 다시 시작해요.</p>
            <ActionButton onClick={onReset}>다시 시작하기</ActionButton>
            <ActionButton variant="ghost" onClick={() => setConfirmReset(false)}>
              그만두기
            </ActionButton>
          </section>
        </div>
      )}
    </section>
  )
}

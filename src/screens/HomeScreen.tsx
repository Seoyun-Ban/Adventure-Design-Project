import { useEffect, useState } from 'react'
import { BottomTabs } from '../components/BottomTabs'
import { NicknameSheet } from '../components/NicknameSheet'
import { LocationIntro } from '../components/LocationIntro'
import { LocationPicker } from '../components/LocationPicker'
import { MapScreen } from './MapScreen'
import { StoryBookScreen } from './StoryBookScreen'
import { AvatarScreen } from './AvatarScreen'
import { ProfileScreen } from './ProfileScreen'
import { ProfileEditScreen } from './ProfileEditScreen'
import { PROVIDER_NAME } from './SignupScreen'
import { ArchiveScreen } from './ArchiveScreen'
import { SettingsScreen } from './SettingsScreen'
import { HelpScreen } from './HelpScreen'
import { QuizHubScreen } from './QuizHubScreen'
import { isBookCaughtUp, storyBooks, totalReadCount } from '../data/storyBooks'
import { places } from '../data/places'
import type { useProgress } from '../hooks/useProgress'
import type { useLocation } from '../hooks/useLocation'
import { rankUpMessage } from '../lib/league'
import { useTutorial } from '../hooks/useTutorial'
import { clearBoot, patchResume, peekBoot } from '../lib/resume'
import type { Place, SubPage, Tab } from '../types'

// 로그인 이후의 메인 화면: 하단 탭 4개 + 잠깐 여는 서브 화면
// - 지도의 '퀴즈' → 퀴즈 고르기
// - 내 정보의 학습 아카이브·도움말, 오른쪽 위 톱니바퀴 → 설정 → 개인정보 고치기
export function HomeScreen({
  initialTab = 'map',
  store,
  equippedOverride,
  location,
  pretendId,
  onPretend,
  onLocationOn,
  onLocationLater,
  onWithdraw,
  onReset,
  onLearn,
  onStartQuiz,
  onLogin,
  onLogout,
  onNotice,
  onReplaySkip,
}: {
  /** 처음 보여줄 탭 (아이템을 바로 입어 보면 아바타 탭) */
  initialTab?: Tab
  store: ReturnType<typeof useProgress>
  /** 도움말 튜토리얼에서만 쓰는 임시 착용 미리보기 */
  equippedOverride?: ReturnType<typeof useProgress>['progress']['equipped']
  /** 실제 내 위치 (App에서 하나만 켠다) */
  location: ReturnType<typeof useLocation>
  /** 숨겨진 위치 고르기로 고른 장소 (없으면 실제 위치) */
  pretendId: string | null
  onPretend: (placeId: string | null) => void
  /** 위치 설명 화면에서 '위치 켜기' / '나중에' */
  onLocationOn: () => void
  onLocationLater: () => void
  /** 회원 탈퇴 (저장된 기록을 지우고 처음 화면으로) */
  onWithdraw: () => void
  /** 처음부터 다시 시작하기 (학습 기록·아바타를 처음 상태로 돌리고 로그인 화면부터 다시) */
  onReset: () => void
  onLearn: (place: Place) => void
  onStartQuiz: (place: Place) => void
  onLogin: () => void
  onLogout: () => void
  /** 화면 아래 안내 메시지 (토스트) */
  onNotice: (message: string) => void
  /** 도움말 튜토리얼을 건너뛸 때 도움말을 열기 전의 탭으로 복귀 */
  onReplaySkip: (tab: Tab) => void
}) {
  const {
    progress,
    completedIds,
    quizDoneIds,
    update,
    equip,
    toggleFavorite,
    recordBattle,
    recordBossResult,
    addInquiry,
  } = store
  // 페이지가 새로 불러와진 직후에는 보던 탭·화면으로 돌아온다 (lib/resume.ts)
  const [tab, setTab] = useState<Tab>(() => peekBoot('tab') ?? initialTab)
  const [page, setPage] = useState<SubPage>(() => peekBoot('page') ?? 'main')
  useEffect(() => {
    clearBoot('tab')
    clearBoot('page')
  }, [])
  // 지금 보는 탭·화면을 적어 둔다. 개인정보 고치기를 나가면 고치던 내용도 지운다.
  useEffect(() => {
    patchResume({ tab, page, ...(page === 'profile-edit' ? {} : { edit: undefined }) })
  }, [tab, page])
  const back = () => setPage('main')
  // 등록한 얼굴 사진은 학습 영상 장면에서만 쓰고, 홈 화면들의 아바타는 기본 얼굴로 보여준다.
  const avatar = {
    nickname: progress.nickname,
    look: progress.look,
    equipped: progress.equipped,
  }
  // 닉네임 바꾸기 창: 내 정보 탭의 연필 버튼
  const [nicknameOpen, setNicknameOpen] = useState(false)
  // 튜토리얼 단계가 보여 달라는 탭으로 옮긴다
  const tutorial = useTutorial()
  const tutorialTab = tutorial.beat?.tab
  const tutorialBeat = tutorial.beat?.id
  useEffect(() => {
    if (tutorialTab) {
      setPage('main')
      setTab(tutorialTab)
    }
  }, [tutorialTab, tutorialBeat])
  // 지도 제목을 5번 빠르게 누르면 여는 위치 고르기 창
  const [pickerOpen, setPickerOpen] = useState(false)

  if (page === 'archive') {
    return (
      <main className="screen home-shell">
        <ArchiveScreen history={progress.history} onBack={back} />
      </main>
    )
  }
  if (page === 'settings') {
    return (
      <main className="screen home-shell">
        <SettingsScreen
          loggedIn={progress.loggedIn}
          nickname={progress.nickname}
          email={
            progress.loginProvider ? `${PROVIDER_NAME[progress.loginProvider]} 계정` : progress.accountEmail
          }
          difficulty={progress.defaultDifficulty}
          pushEnabled={progress.pushEnabled}
          textSize={progress.textSize}
          onTextSizeChange={(textSize) => update({ textSize })}
          onDifficultyChange={(defaultDifficulty) => update({ defaultDifficulty })}
          onPushChange={(pushEnabled) => update({ pushEnabled })}
          onReset={onReset}
          onEditProfile={() => setPage('profile-edit')}
          onBack={back}
          onLogin={onLogin}
          onLogout={onLogout}
        />
      </main>
    )
  }
  if (page === 'profile-edit') {
    return (
      <main className="screen home-shell">
        <ProfileEditScreen
          nickname={progress.nickname}
          look={progress.look}
          faceImage={progress.faceImage}
          onSave={(patch) => {
            update(patch)
            setPage('settings')
            onNotice('개인정보를 저장했어요')
          }}
          onBack={() => setPage('settings')}
          account={{
            loggedIn: progress.loggedIn,
            loginProvider: progress.loginProvider,
            accountEmail: progress.accountEmail,
          }}
          onChangeEmail={(email) =>
            // '이메일 기억하기'로 저장해 둔 이메일도 새 이메일로 바꾼다
            update({ accountEmail: email, ...(progress.rememberedEmail ? { rememberedEmail: email } : {}) })
          }
          onLogin={onLogin}
          onWithdraw={onWithdraw}
          onNotice={onNotice}
        />
      </main>
    )
  }
  if (page === 'help') {
    return (
      <main className="screen home-shell">
        <HelpScreen
          inquiries={progress.inquiries}
          onSendInquiry={addInquiry}
          onBack={back}
          onReplayTutorial={() => {
            const returnTab = tab
            tutorial.registerReplaySkip(() => onReplaySkip(returnTab))
            setPage('main')
            setTab('map')
            tutorial.replay()
          }}
        />
      </main>
    )
  }
  if (page === 'quiz') {
    return (
      <main className="screen home-shell">
        <QuizHubScreen
          completedIds={completedIds}
          quizDoneIds={quizDoneIds}
          onBack={back}
          onStart={onStartQuiz}
        />
      </main>
    )
  }

  return (
    <main className="screen home-shell">
      {tab === 'map' && (
        <MapScreen
          records={progress.records}
          visitedIds={progress.visitedIds}
          favorites={progress.favorites}
          onToggleFavorite={toggleFavorite}
          onLearn={onLearn}
          onQuiz={() => setPage('quiz')}
          onNotice={onNotice}
          locationStatus={tutorial.active ? 'off' : location.status}
          myPosition={location.position}
          onLocationStart={onLocationOn}
          onTitleSecret={() => setPickerOpen(true)}
        />
      )}
      {/* 처음 지도에 들어오면 위치를 쓰는 이유를 먼저 설명하고, 그다음에 브라우저가 허용 여부를 묻는다 */}
      {/* 앱 소개가 끝난 뒤에 위치 설명 화면이 이어진다 */}
      {tab === 'map' && !tutorial.active && !progress.tutorialStep && !progress.locationChoice && (
        <LocationIntro onAllow={onLocationOn} onLater={onLocationLater} />
      )}
      {tab === 'book' && (
        <StoryBookScreen completedIds={completedIds} visitedIds={progress.visitedIds} onLearn={onLearn} />
      )}
      {tab === 'avatar' && (
        <AvatarScreen
          {...avatar}
          equipped={equippedOverride ?? avatar.equipped}
          completedIds={completedIds}
          xp={progress.xp}
          battle={progress.battle}
          league={progress.league}
          onEquip={equip}
          onBattleEnd={(opponent, won) => {
            const rank = recordBattle(opponent, won)
            const message = rankUpMessage(rank.before, rank.after)
            if (message) onNotice(message)
          }}
          bossLog={progress.bossLog}
          onBossFinish={recordBossResult}
          onNotice={onNotice}
        />
      )}
      {tab === 'profile' && (
        <ProfileScreen
          {...avatar}
          loggedIn={progress.loggedIn}
          xp={progress.xp}
          stats={{
            footprints: completedIds.length,
            quizzes: quizDoneIds.length,
            chaptersRead: totalReadCount(completedIds),
            booksCaughtUp: storyBooks.filter((book) =>
              isBookCaughtUp(book, completedIds, progress.visitedIds),
            ).length,
            wins: progress.battle.wins,
            battles: progress.battle.played,
            bossWins: progress.bossWins,
            equippedCount: Object.values(progress.equipped).filter(Boolean).length,
            totalPlaces: places.length,
          }}
          favorites={progress.favorites}
          completedIds={completedIds}
          visitedIds={progress.visitedIds}
          onToggleFavorite={toggleFavorite}
          onOpenPlace={onLearn}
          onEditNickname={() => setNicknameOpen(true)}
          onOpenSettings={() => setPage('settings')}
          onOpenArchive={() => setPage('archive')}
          onOpenHelp={() => setPage('help')}
        />
      )}
      <BottomTabs active={tab} onChange={setTab} />
      {pickerOpen && (
        <LocationPicker
          currentId={pretendId ?? undefined}
          onPick={(placeId) => {
            onPretend(placeId)
            setPickerOpen(false)
          }}
          onUseReal={() => {
            onPretend(null)
            setPickerOpen(false)
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}
      {nicknameOpen && (
        <NicknameSheet
          current={progress.nickname}
          onClose={() => setNicknameOpen(false)}
          onSave={(nickname) => {
            update({ nickname })
            setNicknameOpen(false)
            onNotice('닉네임을 바꿨어요')
          }}
        />
      )}
    </main>
  )
}

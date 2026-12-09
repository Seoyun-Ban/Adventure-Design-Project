// 앱 전체에서 쓰는 타입 정의

export type Screen = 'login' | 'signup' | 'reset' | 'challenge' | 'onboarding' | 'home' | 'learn' | 'quiz'
/** 간편 로그인 회사 */
export type SocialProvider = 'kakao' | 'naver' | 'google'
export type Tab = 'map' | 'book' | 'avatar' | 'profile'
/** 하단 탭 대신 잠깐 여는 화면: 지도의 '퀴즈', 내 정보의 아카이브·도움말·설정(개인정보 고치기) */
export type SubPage = 'main' | 'archive' | 'settings' | 'profile-edit' | 'help' | 'quiz'
export type Difficulty = '쉬움' | '보통' | '어려움'

/** 글자 크기 설정: 학습 글·퀴즈·낱말 풀이에 적용 (lib/textSize.ts, index.css의 --text-scale) */
export type TextSize = 'small' | 'normal' | 'large'

export type IconName =
  | 'layers'
  | 'plus'
  | 'minus'
  | 'locate'
  | 'map'
  | 'book'
  | 'user'
  | 'profile'
  | 'arrow'
  | 'footprint'
  | 'lock'
  | 'check'
  | 'close'
  | 'archive'
  | 'quiz'
  | 'refresh'
  | 'settings'
  | 'sparkle'
  | 'play'
  | 'chevron'
  | 'search'
  | 'bell'
  | 'camera'
  | 'heart'
  | 'edit'
  | 'image'
  | 'help'
  | 'expand'
  | 'stop'

/**
 * 지도에 표시되는 역사 장소
 * - available: 방문해서 학습이 해금된 장소 (프로토타입에서는 "방문했다"고 가정)
 * - locked: 아직 방문하지 않아 잠긴 장소
 * 학습 완료(발자국) 여부는 장소 데이터가 아니라 사용자 진행 상황(useProgress)에서 관리한다.
 */
/** 해금 지점 하나 (이름은 확인용 메모) */
export type UnlockPoint = { name: string; lat: number; lng: number; radius?: number }

export type Place = {
  id: string
  name: string
  region: string
  /** 실제 위치. 지도 위 위치와 '근처에 왔는지' 판단에 쓴다 */
  lat: number
  lng: number
  /** 이 거리(m) 안에 들어오면 방문한 것으로 본다. 넓은 장소는 크게 (기본 500m) */
  radius?: number
  /**
   * 넓은 장소의 해금 지점 (문, 건물 등). 있으면 lat/lng 대신 이 지점들 중
   * 하나라도 반경 안에 들어가면 열린다. 지점에 radius가 없으면 장소의 radius(기본 500m)를 쓴다.
   */
  unlockPoints?: UnlockPoint[]
  /** 지도 위 마커 위치 (지도 영역 기준 %). lat/lng로 계산한다 */
  top: string
  left: string
  /** 지도에서 발자국을 눌렀을 때 보이는 두 줄 요약 */
  summary: string
}

export type QuizItem = {
  question: string
  options: string[]
  /** 정답 보기의 인덱스 (0부터 시작) */
  answer: number
  note: string
  /** 어려움 문제 종류: link = 연도·인물과 한 일 짝짓기, why = 이유 묻기 */
  kind?: 'link' | 'why'
}

/** 장소별 학습 콘텐츠 */
export type PlaceContent = {
  placeId: string
  heroImage: string
  heroAlt: string
  tagline: string
  readMinutes: number
  headline: string
  sectionTitle: string
  body: Record<Difficulty, { intro: string; detail: string }>
  didYouKnow: string
  detailImage: string
  detailCaption: string
  remember: string
  /** 학습 화면 맨 아래 '참고 자료'. 확인된 링크(url)만 연결하고, 없으면 자료 이름만 보여준다 */
  references: { name: string; url?: string }[]
  /** 퀴즈 난이도는 학습 글 난이도와 같다 */
  quiz: Record<Difficulty, QuizItem[]>
}

/** 학습 기록 한 건 (학습 아카이브에 표시) */
/** 학습 아카이브의 한 줄: 학습을 마치거나 퀴즈를 통과할 때마다 하나씩 쌓인다 (같은 장소도 매번) */
export type ArchiveEntry = {
  id: string
  kind: 'learn' | 'quiz'
  placeId: string
  at: string
  /** 학습 난이도 또는 퀴즈 난이도 (난이도를 모르는 예전 기록은 없음) */
  difficulty?: Difficulty
  /** 퀴즈에서 맞힌 수와 전체 문제 수 (모르는 예전 기록은 없음) */
  score?: number
  total?: number
}

export type LearningRecord = {
  placeId: string
  learnedAt: string
  quizAt?: string
}

/** 그림 캐릭터의 머리 모양 (성별마다 고를 수 있는 것이 다르다. data/avatar.ts의 characterStyles) */
export type CharacterStyleId = 'boy-short' | 'boy-sangtu' | 'girl-braid' | 'girl-bob' | 'girl-long'

export type AvatarLook = {
  gender: '남' | '여'
  /** 그림 캐릭터 머리 모양. 없거나 성별과 맞지 않으면 성별 기본 머리 모양을 쓴다 */
  style?: CharacterStyleId
  // 아래 셋은 SVG 캐릭터(Avatar.tsx)용
  body: '마름' | '보통' | '튼튼'
  hair: '짧은 머리' | '긴 머리' | '상투·쪽머리'
  skin: string
}

export type Equipped = Partial<Record<ItemCategory, string>>

export type StoryChapter = {
  title: string
  location: string
  /** 장소와 연결된 챕터면 placeId를 넣는다. 장소가 해금되면 챕터도 해금된다. */
  placeId?: string
  /** placeId가 없는 챕터(아직 콘텐츠 없음)의 해금 여부 */
  unlocked?: boolean
}

export type StoryBookData = {
  id: string
  title: string
  subtitle: string
  /** 표지 색 */
  cover: string
  /** 표지 가운데 한자 한 글자 */
  emblem: string
  tags: string[]
  chapters: StoryChapter[]
}

export type ItemCategory = '장비' | '무기' | '의복'

export type HistoryItem = {
  id: string
  name: string
  shortName: string
  /** 장비 = 머리, 무기 = 손, 의복 = 몸 */
  category: ItemCategory
  /** 이 장소의 학습을 완료하면 아이템을 얻는다 */
  placeId: string
  rarity: string
  description: string
  stats: { 공격: number; 방어: number; 지혜: number }
  /** 그림 캐릭터에 직접 입히는 그림. 비어 있으면 캐릭터 주변에 작은 원형 배지로 보여준다 */
  art?: ItemArt
  /**
   * 그림 옆에 세로로 붙이는 작은 이름표 (예: 두루마리의 '독립선언서').
   * 아이템 목록·상세 창·획득 카드처럼 그림이 클 때만 보여주고, 아바타 손에 들 때는 작아서 뺀다
   */
  tag?: string
}

/**
 * 아이템 그림을 캐릭터에 겹치는 방법
 * - kind: 'image'는 PNG 그림, 'taegukgi'는 코드로 그린 그림
 * - anchor: 아이템 그림에서 캐릭터의 자리(머리: 이마선, 손: 손바닥)에 맞출 점 (아이템 너비·높이 대비 %)
 * - width: 머리 아이템 너비 = 캐릭터 머리 너비 × width
 * - height: 손 아이템 높이 = 캐릭터 키 × height(%)
 * - split, below: 그림을 split 높이(%)에서 위아래로 나눠, 아래쪽(갓끈·투구 목가리개)이 얼굴을 가리지 않게
 *   캐릭터 뒤에 그리거나(behind) 그리지 않는다(hide)
 */
export type ItemArt = {
  kind: 'image' | 'taegukgi'
  src?: string
  anchor: { x: number; y: number }
  width?: number
  height?: number
  split?: number
  below?: 'behind' | 'hide'
}

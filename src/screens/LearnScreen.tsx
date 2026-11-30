import { useState } from 'react'
import { useTutorial } from '../hooks/useTutorial'
import { Icon } from '../components/Icon'
import { ActionButton } from '../components/ActionButton'
import { HistoryScene } from '../components/HistoryScene'
import { Place3D } from '../components/Place3D'
import { PhotoGroup, PhotoViewer, photosOf, usePhotoViewer } from '../components/LearnPhotos'
import { GlossaryProvider, GlossaryText } from '../components/GlossaryText'
import { PlaceItems } from '../components/PlaceItems'
import { annotate } from '../lib/glossary'
import { applyLearningHighlights } from '../lib/learningHighlights'
import { layoutPhotos } from '../lib/photoLayout'
import { getContent } from '../data/contents'
import { learningHighlights } from '../data/learningHighlights'
import type { AvatarLook, Difficulty, Equipped, Place } from '../types'

// 역사 학습 화면: 장소별 콘텐츠를 data/contents.ts에서 불러온다
export function LearnScreen({
  place,
  defaultDifficulty,
  avatar,
  favorite,
  completed,
  onToggleFavorite,
  onBack,
  onComplete,
  onQuiz,
}: {
  place: Place
  defaultDifficulty: Difficulty
  avatar: { nickname: string; look: AvatarLook; equipped: Equipped; faceImage?: string }
  favorite: boolean
  /** 이미 학습을 마친 장소인지 (얻는 아이템을 '획득 완료'로 표시) */
  completed: boolean
  onToggleFavorite: () => void
  onBack: () => void
  onComplete: (difficulty: Difficulty) => void
  /** 퀴즈 난이도는 지금 읽고 있는 학습 단계와 같다 */
  onQuiz: (difficulty: Difficulty) => void
}) {
  // 처음 시작 체험 중에는 '쉬움' 단계로 고정한다 (기본 단계 설정은 그대로 둔다)
  const inTutorial = useTutorial().active
  const [difficulty, setDifficulty] = useState<Difficulty>(inTutorial ? '쉬움' : defaultDifficulty)
  const content = getContent(place.id)
  const text = content.body[difficulty]
  // 낱말 풀이: 화면에 나오는 순서(첫 문단 → 알고 있었나요? → 자세히 읽기 → 외우기 한 줄)대로 넣어, 낱말이 처음 나오는 곳에만 밑줄
  const paragraphs = text.detail.split('\n')
  const sourceTexts = [text.intro, content.didYouKnow, ...paragraphs, content.remember]
  const glossarySegments = annotate(sourceTexts)
  const highlights = learningHighlights[place.id][difficulty]
  const glossed = glossarySegments.map((segments, index) => {
    const candidates =
      index === 0 ? highlights.intro : index >= 2 && index < paragraphs.length + 2 ? highlights.detail[index - 2] : []
    return applyLearningHighlights(sourceTexts[index], segments, candidates ?? [])
  })
  // 사진은 사람이 고르지 않고 문단 사이에 고르게 자동 배치 (사진이 없으면 글만)
  const photoSlots = layoutPhotos(photosOf(place.id), paragraphs.length)
  const [viewing, setViewing] = usePhotoViewer()
  // 한 자리에 사진이 2장 이상이면 옆으로 넘기는 묶음. 자리 안의 사진이 바뀌면(학습 단계 변경) 묶음을 새로 시작한다
  const photosAt = (slot: number) =>
    photoSlots[slot].length > 0 && (
      <PhotoGroup
        key={photoSlots[slot].map((photo) => photo.src).join('|')}
        photos={photoSlots[slot]}
        onOpen={setViewing}
      />
    )

  return (
    <main className="screen learn-screen">
      <div className="learn-hero">
        {content.heroImage ? (
          <img src={content.heroImage} alt={content.heroAlt} />
        ) : (
          <Place3D placeId={place.id} className="hero-3d" />
        )}
        <div className="hero-shade" />
        <button className="icon-button hero-back" onClick={onBack} type="button" aria-label="뒤로 가기">
          <Icon name="arrow" />
        </button>
        <div className="hero-label">
          <span>{content.tagline}</span>
          <h1>{place.name}</h1>
        </div>
        <button
          type="button"
          className={`icon-button hero-favorite ${favorite ? 'active' : ''}`}
          onClick={onToggleFavorite}
          aria-label={favorite ? '관심 장소에서 빼기' : '관심 장소로 추가'}
        >
          <Icon name="heart" size={20} />
        </button>
        <div className="hero-count">
          <Icon name="book" size={15} /> {content.readMinutes}분
        </div>
      </div>
      <GlossaryProvider>
        <article className="learn-article">
          <PlaceItems placeId={place.id} owned={completed} className="learn-items" />
          <div className="difficulty-row">
            <div>
              <span>학습 단계</span>
              <small>나에게 맞게 읽어보세요</small>
            </div>
            <div className="segment-control">
              {(['쉬움', '보통', '어려움'] as Difficulty[]).map((item) => (
                <button
                  type="button"
                  key={item}
                  className={difficulty === item ? 'active' : ''}
                  onClick={() => setDifficulty(item)}
                  disabled={inTutorial && item !== '쉬움'}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="chapter-kicker">
            <span>첫 번째 이야기</span>
            <i />
          </div>
          <h2 style={{ whiteSpace: 'pre-line' }}>{content.headline}</h2>
          <p className="lead">
            <GlossaryText segments={glossed[0]} />
          </p>
          {photosAt(0)}
          <div className="history-note">
            <span>알고 있었나요?</span>
            <p>
              <GlossaryText segments={glossed[1]} />
            </p>
          </div>
          <HistoryScene placeId={place.id} placeName={place.name} {...avatar} />
          {content.detailImage && (
            <figure>
              <img src={content.detailImage} alt={content.detailCaption} />
              <figcaption>{content.detailCaption}</figcaption>
            </figure>
          )}
          <h3>{content.sectionTitle}</h3>
          {paragraphs.map((paragraph, index) => (
            <div key={paragraph} className="learn-paragraph">
              <p>
                <GlossaryText segments={glossed[index + 2]} />
              </p>
              {photosAt(index + 1)}
            </div>
          ))}
          <div className="mini-quiz">
            <Icon name="sparkle" size={22} />
            <div>
              <strong>잠깐, 기억해 볼까요?</strong>
              <span>
                <GlossaryText segments={glossed[glossed.length - 1]} />
              </span>
            </div>
          </div>
          <section className="learn-references">
            <h4>참고 자료</h4>
            <ul>
              {content.references.map((reference) => (
                <li key={reference.name}>
                  {reference.url ? (
                    <a href={reference.url} target="_blank" rel="noopener noreferrer">
                      {reference.name}
                    </a>
                  ) : (
                    reference.name
                  )}
                </li>
              ))}
            </ul>
          </section>
        </article>
      </GlossaryProvider>
      <div className="learn-actions">
        <ActionButton variant="secondary" onClick={() => onComplete(difficulty)}>
          <Icon name="footprint" size={20} /> 학습 완료
        </ActionButton>
        <ActionButton onClick={() => onQuiz(difficulty)}>
          퀴즈 풀어보기 <Icon name="chevron" size={19} />
        </ActionButton>
      </div>
      {viewing && <PhotoViewer photo={viewing} onClose={() => setViewing(null)} />}
    </main>
  )
}

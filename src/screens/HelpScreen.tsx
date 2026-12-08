import { useState } from 'react'
import { Icon } from '../components/Icon'
import { ActionButton } from '../components/ActionButton'
import { SubpageHeader } from '../components/SubpageHeader'
import { LEVEL_POWER, XP_FIRST_LEVEL, XP_LEVEL_STEP, XP_PER_CORRECT } from '../data/avatar'
import { TOGETHER_MIN_PLACES } from '../data/battle'
import type { Inquiry, InquiryKind } from '../hooks/useProgress'

// 도움말: 앱 사용법 + 자주 묻는 질문 (초등학생 눈높이, 누르면 펼쳐지는 방식) + 문의하기
// 문의는 지금 기기에만 저장한다 (실제 서비스에서는 서버에 저장하고 운영팀이 답변한다).
// 내용은 실제 앱 동작과 맞아야 한다. 기능을 바꾸면 여기 설명도 함께 고친다.

type HelpItem = { q: string; a: string[] }

const guide: HelpItem[] = [
  {
    q: '발자국 남기기',
    a: [
      '역사 장소에 직접 가서 500m 안에 들어가면 그 장소가 열려요. 위치를 켜 두세요.',
      '지도에서 초록색으로 표시된 장소를 눌러요.',
      '아래에 나온 카드를 누르면 그 장소를 공부할 수 있어요.',
      "다 읽고 '학습 완료'를 누르면 지도에 내 발자국이 찍혀요.",
    ],
  },
  {
    q: '학습과 퀴즈',
    a: [
      '학습 화면 위에서 쉬움, 보통, 어려움 중 나에게 맞는 단계를 고를 수 있어요.',
      '밑줄 친 낱말을 누르면 뜻을 볼 수 있어요. 바깥을 누르거나 화면을 밀면 닫혀요.',
      '중간에 있는 영상 장면의 재생 버튼을 누르면 역사 인물과 내 캐릭터가 이야기를 나눠요.',
      "'퀴즈 풀어보기'를 누르면 같은 단계의 문제가 나와요. 쉬움은 2개, 보통은 3개, 어려움은 5개예요. 절반 이상 맞히면 퀴즈 완료예요.",
      '쉬움은 O/X와 보기 3개 문제예요. 틀리면 힌트를 보고 한 번 더 고를 수 있어요. 보통은 보기 4개, 어려움은 연도·인물을 짝짓거나 이유를 묻는 문제가 나와요.',
      "지도 아래의 '퀴즈'를 누르면 학습한 장소를 골라 퀴즈를 풀 수 있어요. 이미 푼 퀴즈도 새 문제로 다시 풀 수 있어요.",
    ],
  },
  {
    q: '이야기책',
    a: [
      '배운 내용이 주제별로 책에 모여요. 예를 들어 경복궁과 수원화성은 「조선의 궁궐」 책에 들어 있어요.',
      '장소를 공부하면 그 장소의 이야기가 열리고, 책마다 얼마나 읽었는지 보여줘요.',
      '위의 검색 칸에 인물이나 장소 이름을 적으면 책을 찾을 수 있어요.',
    ],
  },
  {
    q: '아바타와 아이템',
    a: [
      '장소를 공부하면 그 장소의 역사 아이템을 얻어요. 지도 카드에서 어떤 아이템을 얻는지 미리 볼 수 있어요.',
      "처음 학습을 마치면 아이템 카드가 빙글 돌며 나타나요. '바로 입어보기'를 누르면 아바타 탭에서 입은 모습을 볼 수 있어요.",
      '아바타 탭에서 아이템을 눌러 머리, 손, 몸에 착용할 수 있어요.',
      '아이템마다 공격, 방어, 지혜 능력치가 있어요.',
    ],
  },
  {
    q: '친구들과 보스전',
    a: [
      `아바타 탭의 '함께하기'에서 '보스전 (협동)'을 눌러요. 한 기기에서 2~4명이 번갈아 가며 함께해요. 학습을 마친 장소가 ${TOGETHER_MIN_PLACES}곳 이상이어야 열려요.`,
      '문제는 내가 학습을 마친 장소에서만 나와요.',
      '함께할 친구 이름을 적으면 까먹기 괴물이 나타나요. 친구가 많을수록 괴물의 체력도 늘어나요.',
      '내 차례에 쉬움·보통·어려움 중 하나를 골라 문제를 풀어요. 맞히면 괴물에게 피해를 주고, 어려울수록 피해가 커요. 연속으로 맞히면 콤보로 더 큰 피해를 줘요. 문제마다 15초 안에 답해야 해요.',
      '틀리거나 시간이 다 되면 괴물이 반격해서 팀 하트(3개)가 하나 줄어요. 하트가 모두 사라지면 져요.',
      '하트가 남은 채 10라운드 안에 괴물을 쓰러뜨리면 모두 함께 이겨요. 경험치와 배지 ‘함께 물리친 괴물’을 받아요. 순위는 매기지 않아요.',
    ],
  },
  {
    q: '친구와 대결',
    a: [
      `아바타 탭의 '함께하기'에서 '대결 (경쟁)'을 누르고 대결할 친구를 골라요. 내 대결 기록도 여기서 볼 수 있어요. 위쪽 '랭킹' 탭에서는 나와 친구들의 순위를 볼 수 있어요. 학습을 마친 장소가 ${TOGETHER_MIN_PLACES}곳 이상이어야 열리고, 문제도 그 장소에서만 나와요.`,
      '내 차례마다 쉬움·보통·어려움 중 난이도를 골라요. 문제를 맞히면 공격하거나 방어할 수 있고, 어려운 문제일수록 공격이 세고 방어도 더 많이 막아요. 틀리면 그 차례는 넘어가요.',
      '상대의 체력을 먼저 0으로 만들면 이겨요. 끝나면 다시 도전할 수 있어요.',
      '순위는 이긴 횟수가 많을수록 높고, 같으면 승률이 높은 쪽이 앞서요. 친구에게 받은 도전장 대결 결과도 내 승패에 들어가요. 친구들도 시간이 지나면서 서로 겨루기 때문에 순위가 바뀔 수 있어요. 순위가 오르면 알려 드려요.',
      "'도전장 보내기'를 누르면 내 아바타가 담긴 링크를 진짜 친구에게 보낼 수 있어요. 얼굴 사진은 들어가지 않아요.",
    ],
  },
  {
    q: '전투력 올리는 법',
    a: [
      `전투력은 '착용한 아이템 능력치'에 '레벨 × ${LEVEL_POWER}점'을 더한 값이에요.`,
      `퀴즈를 맞힐 때마다 경험치를 얻어요 (쉬움 ${XP_PER_CORRECT.쉬움}, 보통 ${XP_PER_CORRECT.보통}, 어려움 ${XP_PER_CORRECT.어려움}). 레벨이 오를수록 다음 레벨까지 필요한 경험치가 ${XP_LEVEL_STEP}씩 늘어나요 (1→2레벨 ${XP_FIRST_LEVEL}, 2→3레벨 ${XP_FIRST_LEVEL + XP_LEVEL_STEP}).`,
      '공부해서 얻은 아이템을 착용하면 전투력이 더 올라가요. 아바타 탭의 ⓘ 버튼에서 내 전투력 계산을 볼 수 있어요.',
    ],
  },
  {
    q: '내 정보와 설정',
    a: [
      '내 정보 탭에서 배지, 관심 장소, 학습 아카이브(지금까지 배운 기록), 도움말을 볼 수 있어요.',
      '내 정보 오른쪽 위의 톱니바퀴를 누르면 설정이 열려요. 기본 학습 단계와 알림을 바꿀 수 있어요.',
      "처음에 해 본 경복궁 이야기 체험 뒤에도, 이 도움말 맨 위의 '처음 시작 체험 다시 보기'를 눌러 같은 순서로 다시 해 볼 수 있어요. 다시 봐도 학습 기록은 바뀌지 않아요.",
      "설정의 '개인정보 고치기'에서 닉네임, 성별, 머리 모양, 얼굴 사진을 바꿀 수 있어요.",
      "같은 화면 아래 '계정 관리'에서 이메일과 비밀번호를 바꿀 수 있어요. 카카오·네이버·구글로 로그인했다면 그 회사에서 바꿔요.",
    ],
  },
]

const faq: HelpItem[] = [
  {
    q: '기록은 어디에 저장되나요?',
    a: [
      '발자국, 퀴즈, 아이템 같은 기록은 지금 쓰고 있는 이 기기(브라우저) 안에 저장돼요.',
      '그래서 다른 휴대폰이나 컴퓨터에서는 보이지 않아요.',
      "설정(내 정보 오른쪽 위 톱니바퀴)의 '처음부터 다시 시작하기'를 누르면 학습 기록과 아바타가 처음 상태로 돌아가요.",
    ],
  },
  {
    q: '얼굴 사진은 어디로 가나요?',
    a: [
      '찍은 얼굴 사진은 얼굴 모양대로 잘라(설정에서 “만화풍”을 고르면 만화처럼 바꿔) 이 기기 안에만 저장해요. 얼굴을 찾는 일도 이 기기 안에서 해서, 사진을 다른 곳(서버)으로 보내지 않아요.',
      '처음 얼굴을 등록할 때는 얼굴 인식 준비 때문에 몇 초 걸릴 수 있어요. 얼굴이 잘 안 보이면 밝은 곳에서 정면을 바라보고 다시 찍어 주세요.',
      '사진은 학습 영상 장면 속 내 캐릭터 얼굴에만 쓰여요.',
      "설정의 '개인정보 고치기'에서 다시 찍거나 지울 수 있어요.",
    ],
  },
  {
    q: '잠긴 장소는 어떻게 여나요?',
    a: [
      '자물쇠가 있는 장소는 그 역사 장소에 직접 찾아가서 500m 안에 들어가면 열려요.',
      '앱을 켜 두고 있으면 열릴 때 알림으로 알려줄게요. 설정에서 알림을 켜 두세요.',
      '위치가 정확하지 않으면 열리지 않을 수 있어요. 건물 밖에서 다시 해 보세요.',
    ],
  },
  {
    q: '회원 탈퇴는 어떻게 하나요?',
    a: [
      "설정 → '개인정보 고치기' 맨 아래의 '회원 탈퇴'를 눌러요.",
      '학습 기록과 아바타가 모두 지워지고, 지운 기록은 되돌릴 수 없어요. 부모님과 함께 정해 주세요.',
    ],
  },
  {
    q: '내 위치는 저장되나요?',
    a: [
      '정확한 위치는 저장하지 않아요. 어떤 장소를 방문했는지만 기억해요.',
      '위치는 앱을 보고 있을 때만 써요. 앱을 닫으면 위치를 쓰지 않아요.',
      "카카오톡 같은 앱 안에서 열면 위치를 쓸 수 없을 수 있어요. 그럴 땐 '다른 브라우저로 열기'를 눌러 주세요.",
    ],
  },
]

const INQUIRY_KINDS: InquiryKind[] = ['사용 방법', '오류 신고', '학습 내용', '기타']
const TITLE_MAX = 40
const BODY_MAX = 1000

const formatDate = (iso: string) => {
  const date = new Date(iso)
  return `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}`
}

export function HelpScreen({
  inquiries,
  onSendInquiry,
  onBack,
  onReplayTutorial,
}: {
  inquiries: Inquiry[]
  onSendInquiry: (inquiry: Pick<Inquiry, 'kind' | 'title' | 'body'>) => void
  onBack: () => void
  /** 최초 실행 튜토리얼을 진행 기록 없이 처음부터 다시 보기 */
  onReplayTutorial: () => void
}) {
  const [view, setView] = useState<'main' | 'write' | 'sent' | 'history'>('main')
  const toMain = () => setView('main')

  if (view === 'write') {
    return (
      <section className="utility-screen help-screen">
        <SubpageHeader title="문의하기" subtitle="궁금한 점이나 불편한 점을 알려 주세요" onBack={toMain} />
        <InquiryForm
          onSend={(inquiry) => {
            onSendInquiry(inquiry)
            setView('sent')
          }}
        />
      </section>
    )
  }

  if (view === 'sent') {
    return (
      <section className="utility-screen help-screen">
        <SubpageHeader title="문의하기" subtitle="운영팀이 확인하고 답변해 드려요" onBack={toMain} />
        <div className="inquiry-sent" role="status">
          <span className="auth-done-icon">
            <Icon name="check" size={30} />
          </span>
          <h2>문의를 보냈어요</h2>
          <p>답변이 오면 여기서 확인할 수 있어요.</p>
          <ActionButton onClick={() => setView('history')}>내 문의 내역 보기</ActionButton>
          <ActionButton variant="ghost" onClick={toMain}>
            도움말로 돌아가기
          </ActionButton>
        </div>
      </section>
    )
  }

  if (view === 'history') {
    return (
      <section className="utility-screen help-screen">
        <SubpageHeader title="내 문의 내역" subtitle={`모두 ${inquiries.length}건`} onBack={toMain} />
        {inquiries.length === 0 ? (
          <p className="inquiry-empty">아직 보낸 문의가 없어요.</p>
        ) : (
          inquiries.map((inquiry) => (
            <details key={inquiry.id} className="help-item inquiry-item">
              <summary>
                <span className="inquiry-head">
                  <small>
                    {inquiry.kind} · {formatDate(inquiry.createdAt)}
                  </small>
                  <strong>{inquiry.title}</strong>
                </span>
                <em className={inquiry.answer ? 'answered' : 'waiting'}>
                  {inquiry.answer ? '답변 완료' : '답변 대기 중'}
                </em>
              </summary>
              <div className="inquiry-body">
                <p>{inquiry.body}</p>
                {inquiry.answer ? (
                  <div className="inquiry-answer">
                    <strong>운영팀 답변 · {formatDate(inquiry.answer.at)}</strong>
                    <p>{inquiry.answer.body}</p>
                  </div>
                ) : (
                  <p className="inquiry-wait-note">운영팀이 확인하고 있어요. 조금만 기다려 주세요.</p>
                )}
              </div>
            </details>
          ))
        )}
      </section>
    )
  }

  return (
    <section className="utility-screen help-screen">
      <SubpageHeader title="도움말" subtitle="궁금한 항목을 눌러 보세요" onBack={onBack} />
      <button type="button" className="tour-replay" onClick={onReplayTutorial}>
        <span>
          <Icon name="sparkle" size={20} />
        </span>
        <span>
          <strong>처음 시작 체험 다시 보기</strong>
          <small>처음과 같은 순서로 직접 해 봐요</small>
        </span>
        <Icon name="chevron" size={18} />
      </button>
      <HelpGroup title="앱 사용법" items={guide} />
      <HelpGroup title="자주 묻는 질문" items={faq} />
      <div className="help-group">
        <h3 className="section-title">문의하기</h3>
        <p className="help-contact-copy">찾는 답이 없나요? 운영팀에게 직접 물어보세요.</p>
        <div className="help-contact">
          <button type="button" onClick={() => setView('write')}>
            <Icon name="edit" size={20} />
            문의하기
          </button>
          <button type="button" onClick={() => setView('history')}>
            <Icon name="archive" size={20} />내 문의 내역 ({inquiries.length})
          </button>
        </div>
      </div>
    </section>
  )
}

/** 문의 쓰기: 종류, 제목, 내용. 제목과 내용을 채워야 보낼 수 있다 */
function InquiryForm({ onSend }: { onSend: (inquiry: Pick<Inquiry, 'kind' | 'title' | 'body'>) => void }) {
  const [kind, setKind] = useState<InquiryKind>('사용 방법')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const canSend = title.trim().length > 0 && body.trim().length > 0

  return (
    <div className="inquiry-form">
      <div className="field">
        <span id="inquiry-kind">문의 종류</span>
        <div className="settings-segments inquiry-kinds" role="group" aria-labelledby="inquiry-kind">
          {INQUIRY_KINDS.map((item) => (
            <button
              type="button"
              key={item}
              className={kind === item ? 'active' : ''}
              aria-pressed={kind === item}
              onClick={() => setKind(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <label className="field">
        <span>제목</span>
        <input
          maxLength={TITLE_MAX}
          placeholder="예: 퀴즈가 다음으로 넘어가지 않아요"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>
      <label className="field">
        <span className="field-label-row">
          내용
          <em>
            {body.length}/{BODY_MAX}
          </em>
        </span>
        <textarea
          maxLength={BODY_MAX}
          rows={6}
          placeholder="어떤 화면에서 무엇을 했는지 자세히 적어 주면 더 빨리 도와줄 수 있어요."
          value={body}
          onChange={(event) => setBody(event.target.value)}
        />
      </label>
      <ActionButton
        disabled={!canSend}
        onClick={() => canSend && onSend({ kind, title: title.trim(), body: body.trim() })}
      >
        보내기
      </ActionButton>
      {!canSend && <p className="auth-note">제목과 내용을 적으면 보낼 수 있어요.</p>}
    </div>
  )
}

function HelpGroup({ title, items }: { title: string; items: HelpItem[] }) {
  return (
    <div className="help-group">
      <h3 className="section-title">{title}</h3>
      {items.map((item) => (
        <details key={item.q} className="help-item">
          <summary>{item.q}</summary>
          <ul>
            {item.a.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  )
}

import { keepNumbers } from "@/lib/keep-numbers";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import ConsentButton from "@/components/ConsentButton";
import ContactModal from "@/components/ContactModal";
import { SITE } from "@/i18n/ko";

const title = "개인정보처리방침 | Am I Paid Fairly?";
const description =
  "Am I Paid Fairly?가 무엇을 저장하고 무엇을 저장하지 않는지 설명합니다. 연봉 비교, 익명 연봉 제보, 서버 접속 기록, 쿠키와 구글 서비스.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE}/ko/privacy`,
    languages: { en: `${SITE}/privacy`, ko: `${SITE}/ko/privacy`, "x-default": `${SITE}/privacy` },
  },
  openGraph: { title, description, url: `${SITE}/ko/privacy`, siteName: "Am I Paid Fairly?", locale: "ko_KR", type: "website" },
};

const link = "text-emerald-400 underline hover:text-emerald-300";

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20">
      <h2 className="mb-3 text-xl font-bold text-slate-100">{title}</h2>
      <div className="space-y-3 rounded-xl border border-dark-border bg-dark-card p-5 text-sm leading-relaxed text-slate-300 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

export default function KoPrivacyPage() {
  return keepNumbers(
    <main className="mx-auto max-w-3xl px-4 py-12">
      <nav className="mb-8 text-sm text-slate-500">
        <Link href="/ko" className="hover:text-slate-300">홈</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-300">개인정보처리방침</span>
      </nav>
      <header className="mb-10">
        <h1 className="text-3xl font-extrabold leading-tight text-slate-50 sm:text-4xl">개인정보처리방침</h1>
        <p className="mt-3 text-sm text-slate-500">시행일: 2026년 12월 28일</p>
        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          amipaidfairly.com은 한국의 개인 개발자가 운영합니다. 회원 가입이 없고, 이름이나 회사명을 묻지 않아요. 무엇을 어디에 얼마나
          저장하는지 이 페이지에 적었습니다.
        </p>
      </header>

      <div className="flex flex-col gap-8">
        <Section title="연봉 비교와 계산기">
          <p>
            연봉을 비교하면 직업, 나라, 금액이 서버로 전송돼 결과를 계산하는 데만 쓰이고 저장되지 않습니다. 실수령액 계산기, 오퍼 비교기, 자산
            시뮬레이터는 브라우저 안에서 계산해요.
          </p>
          <p>
            입력한 금액은 열려 있는 탭에 남고, 영어 홈에서 비교한 최근 다섯 건은 다시 열어 볼 수 있게 브라우저 저장소에 남습니다. 브라우저에서
            사이트 데이터를 지우면 둘 다 사라져요. 금액은 페이지 주소에 넣지 않습니다. 다만 자산 시뮬레이터에서 결과 링크를 복사하면, 받는 사람이
            같은 결과를 볼 수 있도록 복사한 링크에 금액이 들어가요.
          </p>
        </Section>

        <Section id="salary-reports" title="익명 연봉 제보">
          <p>제보는 선택이고, 하지 않아도 다른 기능은 똑같이 쓸 수 있어요. 제보하면 다음 항목을 저장합니다.</p>
          <ul>
            <li>필수: 직업, 나라, 경력 구간, 기본 연봉과 통화</li>
            <li>선택: 총보상, 회사 유형, 회사 규모</li>
            <li>제보한 달(날짜는 남기지 않음)과 검수 상태</li>
            <li>
              같은 날 중복 제보를 막는 코드. IP 주소, 직업, 나라를 되돌릴 수 없게 바꾼 값이에요. 변환에 쓰는 무작위 키는 날마다 버리기 때문에
              운영자도 원래 IP를 알아낼 수 없습니다
            </li>
          </ul>
          <p>
            목적은 직업·나라별 연봉 통계를 만드는 것 하나입니다. 승인된 제보가 5건 이상 모인 묶음만 중앙값과 25~75% 구간을 공개하고, 개별 제보는
            팔거나 넘기지 않아요.
          </p>
          <p>
            제보는 제보한 달부터 3년이 지나면 삭제합니다. 누가 보냈는지 알 수 있는 정보가 없어서 나중에 본인 제보를 찾아 드리기는 어려워요.
            지우고 싶다면 보낸 직후에 입력한 내용을 이메일로 알려 주세요. 일치하는 제보를 찾으면 삭제하겠습니다.
          </p>
        </Section>

        <Section title="서버 접속 기록">
          <p>
            서버에는 IP 주소, 접속 시각, 페이지 주소, 브라우저 종류가 접속 기록으로 남습니다. 사이트를 안정적으로 운영하고 악용을 막는 데 써요.
            오래된 기록 파일은 새 기록이 쌓이면 자동으로 지워집니다. 제보할 때 입력한 내용은 접속 기록에 들어가지 않아요.
          </p>
        </Section>

        <Section title="쿠키, 방문 분석, 광고">
          <p>
            <strong className="text-slate-100">구글 애널리틱스 4</strong>로 어떤 페이지를 보는지, 대략 어느 지역에서 어떤 기기로 오는지
            확인합니다. 쿠키를 만들고 브라우저에 무작위 번호를 붙여요. 비교한 직업과 나라는 전송되지만 연봉은 전송하지 않습니다.
          </p>
          <p>
            <strong className="text-slate-100">구글 애드센스</strong>는 광고를 보여 주려고 설치했어요. 구글과 협력사는 이 사이트와 다른 사이트
            방문 기록을 바탕으로 광고를 고르기 위해 쿠키를 쓸 수 있습니다. 맞춤 광고는{" "}
            <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className={link}>구글 광고 설정</a>에서 끌 수
            있고, 구글이 이 정보를 쓰는 방식은{" "}
            <a href="https://policies.google.com/technologies/partner-sites?hl=ko" target="_blank" rel="noopener noreferrer" className={link}>
              구글 안내
            </a>에 나와 있어요.
          </p>
          <p>
            기기 시간대가 유럽경제지역, 영국, 스위스이면 동의하기 전까지 두 스크립트를 불러오지 않습니다. 그 밖의 지역에서는 기본으로 불러오고,
            브라우저가 추적 거부 신호(GPC)를 보내면 불러오지 않아요. 선택은 언제든{" "}
            <ConsentButton label="쿠키 설정" className={link} />에서 바꿀 수 있습니다.
          </p>
        </Section>

        <Section title="처리를 맡기는 곳과 국외 보관">
          <p>서비스를 쓰는 시점에 인터넷으로 전송되며, 보관 기간은 위에 적은 내용을 따릅니다.</p>
          <ul>
            <li>Oracle Cloud (일본): 웹 서버 운영, 접속 기록 보관</li>
            <li>Neon (싱가포르): 익명 연봉 제보 데이터베이스</li>
            <li>Google (미국 등): 방문 분석과 광고. 위의 쿠키 설정에서 거부할 수 있어요</li>
          </ul>
        </Section>

        <Section title="이용자의 권리">
          <p>
            본인의 개인정보를 열람, 정정, 삭제하거나 처리를 멈춰 달라고 요청할 수 있고, 동의는 언제든 철회할 수 있습니다. 아래 이메일로 알려
            주세요. 다른 기관의 도움이 필요하면 개인정보침해신고센터(국번 없이 118)나 개인정보분쟁조정위원회(1833-6972)에 문의할 수 있어요.
          </p>
          <p>만 14세 미만 어린이를 대상으로 하지 않으며, 어린이의 개인정보를 일부러 수집하지 않습니다.</p>
        </Section>

        <Section title="문의와 변경 안내">
          <p>개인정보 보호책임자: 오찬혁 (운영자)</p>
          <ContactModal />
          <p>내용이 바뀌면 이 페이지와 맨 위 시행일을 고쳐서 알립니다.</p>
        </Section>
      </div>
    </main>
  );
}

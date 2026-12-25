import { cloneElement, createElement, Fragment, isValidElement, type ReactNode } from "react";
import Link from "next/link";

// 숫자·금액이 줄 중간에서 갈라지지 않게 묶는다.
//
// 아이폰(WebKit)은 word-break: keep-all 문장에서 "£40,000"의 쉼표 뒤를 줄바꿈 자리로 본다.
// 크롬과 리눅스 WebKit은 그렇지 않아 CSS만으로는 확인도 보장도 안 된다.
// 그래서 금액이 든 어절을 white-space: nowrap 으로 감싼다. 이건 모든 엔진이 똑같이 지킨다.
//   - "£40,000" "1.5%" "$140,000입니다"  → 한 덩어리
//   - "DKK 446,000" "5,526만 원" "3억 원" → 통화 코드·단위까지 한 덩어리
const NUMBER_WITH_SEPARATOR = /\d[.,]\d/;
const CURRENCY_CODE = /^[(~]?[A-Z]{3}$/;
const ENDS_WITH_KO_UNIT = /\d[만억천조]$/;
const STARTS_WITH_CURRENCY_WORD = /^(원|엔|달러|유로)/;
const MAX_KEEP = 26; // 이보다 긴 어절은 묶으면 좁은 화면에서 넘칠 수 있어 숫자 부분만 묶는다

// "미국·독일·영국·싱가포르·호주"처럼 가운뎃점으로 길게 이은 말은 점 뒤에서만 끊기게 한다
const LONG_DOTTED = /[^\s·]+(?:·[^\s·]+){2,}/g;

function wrapText(input: string, at: string): ReactNode {
  const text = input.replace(LONG_DOTTED, (m) => m.replace(/·/g, "·\u200b"));
  if (!/\d/.test(text)) return text;
  const words = text.split(/([ \n\t]+)/); // 짝수 칸은 어절, 홀수 칸은 공백 (\u00a0은 어절의 일부)
  const out: ReactNode[] = [];
  let plain = "";
  const flush = () => {
    if (plain) out.push(plain);
    plain = "";
  };
  const keep = (s: string) => {
    flush();
    out.push(
      <span key={`${at}n${out.length}`} className="whitespace-nowrap">
        {s}
      </span>
    );
  };
  for (let i = 0; i < words.length; i++) {
    let w = words[i];
    if (i % 2 === 1 || !w) {
      plain += w;
      continue;
    }
    const next = () => words[i + 2] ?? "";
    let joined = false;
    if (CURRENCY_CODE.test(w) && /^\d/.test(next())) {
      w += "\u00a0" + next();
      i += 2;
      joined = true;
    }
    if (ENDS_WITH_KO_UNIT.test(w) && STARTS_WITH_CURRENCY_WORD.test(next())) {
      w += "\u00a0" + next();
      i += 2;
      joined = true;
    }
    if (!joined && !NUMBER_WITH_SEPARATOR.test(w)) {
      plain += w;
    } else if (w.length <= MAX_KEEP) {
      keep(w);
    } else {
      for (const part of w.split(/([^\s\d(]{0,3}\d[\d.,]*\d%?)/)) {
        if (NUMBER_WITH_SEPARATOR.test(part)) keep(part);
        else plain += part;
      }
    }
  }
  flush();
  if (out.length === 1 && typeof out[0] === "string") return out[0];
  return createElement(Fragment, null, ...out);
}

const SKIP = new Set(["script", "style", "svg", "option", "select", "textarea", "input", "title"]);

/** JSX 나무를 내려가며 글자만 바꾼다. 우리가 만든 컴포넌트 안쪽은 건드리지 않는다(각자 반환값에서 부른다). */
// at: 형제끼리 key가 겹치지 않게 하는 자리 이름
export function keepNumbers(node: ReactNode, at = "k"): ReactNode {
  if (typeof node === "string") return wrapText(node, at);
  if (Array.isArray(node)) {
    return node.map((n, i) => {
      const r = keepNumbers(n, `${at}${i}-`);
      // 배열 안의 글자가 Fragment로 바뀌면 key가 필요하다
      return typeof n === "string" && isValidElement(r) ? cloneElement(r, { key: `${at}${i}` }) : r;
    });
  }
  if (!isValidElement<{ children?: ReactNode }>(node)) return node;
  const isHost = typeof node.type === "string";
  if (isHost ? SKIP.has(node.type as string) : node.type !== Link && node.type !== Fragment) return node;
  const children = node.props.children;
  if (children === undefined || children === null) return node;
  return Array.isArray(children)
    ? cloneElement(node, undefined, ...children.map((c, i) => keepNumbers(c, `${at}${i}-`)))
    : cloneElement(node, undefined, keepNumbers(children));
}


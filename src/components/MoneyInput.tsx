"use client";

import { useLayoutEffect, useReducer, useRef, type ChangeEvent, type InputHTMLAttributes } from "react";

// 천 단위 쉼표가 붙는 금액 입력칸.
// 예전 방식(value={n.toLocaleString()})은 두 가지가 깨졌다:
//  1) 쉼표 바로 뒤에서 지우면 쉼표만 지워졌다가 다시 붙어서 "안 지워지는" 것처럼 보였다
//  2) 가운데를 고치면 커서가 맨 끝으로 튀었다
// 여기서는 쉼표를 지우면 그 앞 숫자를 지우고, 고친 뒤에도 커서를 같은 숫자 위치에 둔다.
type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "inputMode"> & {
  /** null이면 빈칸. allowZero가 없으면 0도 빈칸으로 보인다 */
  value: number | null;
  /** empty: 칸을 완전히 비웠는지(0을 넣은 것과 구분) */
  onValueChange: (value: number, empty: boolean) => void;
  /** 0이 뜻있는 칸(예: 생활비 0원) */
  allowZero?: boolean;
};

const MAX_DIGITS = 13; // 9조까지. 그 이상은 계산이 의미 없다

function format(n: number | null, allowZero?: boolean) {
  return n || (allowZero && n === 0) ? n.toLocaleString("en-US") : "";
}

export default function MoneyInput({ value, onValueChange, allowZero, ...rest }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const caretDigits = useRef<number | null>(null); // 커서 왼쪽에 있어야 할 숫자 개수
  const text = format(value, allowZero);
  // 값이 그대로여도(글자를 치거나 자릿수 한도를 넘긴 경우) 다시 그려 커서를 제자리에 둔다
  const [, redraw] = useReducer((x: number) => x + 1, 0);

  useLayoutEffect(() => {
    const el = ref.current;
    const want = caretDigits.current;
    if (!el || want === null || document.activeElement !== el) return;
    caretDigits.current = null;
    let pos = 0;
    let seen = 0;
    while (pos < el.value.length && seen < want) {
      if (/\d/.test(el.value[pos])) seen++;
      pos++;
    }
    el.setSelectionRange(pos, pos);
  });

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    let raw = e.target.value;
    // "$55,000.50"처럼 소수점이 있는 금액을 붙여 넣으면 소수점 아래는 버린다 (5,500,050이 되지 않게)
    raw = raw.replace(/\.\d{1,2}(?!\d)/, "");
    const caret = e.target.selectionStart ?? raw.length;
    const inputType = (e.nativeEvent as InputEvent).inputType ?? "";
    let digits = raw.replace(/\D/g, "");
    let left = raw.slice(0, caret).replace(/\D/g, "").length;

    // 쉼표 하나만 지워진 경우: 숫자는 그대로라 아무 일도 안 일어난 것처럼 보인다 → 옆 숫자를 지운다
    if (digits === text.replace(/\D/g, "") && raw.length === text.length - 1) {
      if (inputType === "deleteContentForward") {
        digits = digits.slice(0, left) + digits.slice(left + 1);
      } else if (left > 0) {
        digits = digits.slice(0, left - 1) + digits.slice(left);
        left -= 1;
      }
    }

    const trimmed = digits.replace(allowZero ? /^0+(?=\d)/ : /^0+/, "");
    left -= digits.length - trimmed.length;
    digits = trimmed.slice(0, MAX_DIGITS);
    caretDigits.current = Math.max(0, Math.min(left, digits.length));
    onValueChange(digits ? Number(digits) : 0, digits === "");
    redraw();
  }

  return (
    <input
      {...rest}
      ref={ref}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={text}
      onChange={handleChange}
    />
  );
}

/** 입력칸 안 왼쪽에 놓인 통화 기호("CHF", "COL$" 등)와 숫자가 겹치지 않을 왼쪽 여백(px) */
export function symbolPadding(symbol: string, left: number): number {
  return left + Math.max(12, symbol.length * 10) + 8;
}

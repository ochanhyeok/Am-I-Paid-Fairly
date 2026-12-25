"use client";

import { useLayoutEffect, useRef, type ChangeEvent, type InputHTMLAttributes } from "react";

// 천 단위 쉼표가 붙는 금액 입력칸.
// 예전 방식(value={n.toLocaleString()})은 두 가지가 깨졌다:
//  1) 쉼표 바로 뒤에서 지우면 쉼표만 지워졌다가 다시 붙어서 "안 지워지는" 것처럼 보였다
//  2) 가운데를 고치면 커서가 맨 끝으로 튀었다
// 여기서는 쉼표를 지우면 그 앞 숫자를 지우고, 고친 뒤에도 커서를 같은 숫자 위치에 둔다.
type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "inputMode"> & {
  value: number;
  onValueChange: (value: number) => void;
};

const MAX_DIGITS = 13; // 9조까지. 그 이상은 계산이 의미 없다

function format(n: number) {
  return n ? n.toLocaleString("en-US") : "";
}

export default function MoneyInput({ value, onValueChange, ...rest }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const caretDigits = useRef<number | null>(null); // 커서 왼쪽에 있어야 할 숫자 개수
  const text = format(value);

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
    const raw = e.target.value;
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

    digits = digits.replace(/^0+/, "").slice(0, MAX_DIGITS);
    caretDigits.current = Math.min(left, digits.length);
    onValueChange(digits ? Number(digits) : 0);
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

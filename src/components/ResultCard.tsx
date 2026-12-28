import CountUpAnimation from "./CountUpAnimation";
import { countBelow } from "@/lib/format";

interface Props {
  percentile: number; // 0~100 (유저가 넘어선 비율)
  occupationTitle: string;
}

export default function ResultCard({ percentile, occupationTitle }: Props) {
  const count = countBelow(percentile);

  // 색상: 42개국 중 70% 이상보다 높으면 초록, 40~70% 노랑, 그 아래 빨강
  const bgColor =
    percentile >= 70
      ? "bg-emerald-500"
      : percentile >= 40
        ? "bg-yellow-500"
        : "bg-red-500";

  const lightTextColor =
    percentile >= 70
      ? "text-emerald-100"
      : percentile >= 40
        ? "text-yellow-100"
        : "text-red-100";

  return (
    <div className={`${bgColor} rounded-2xl p-6 text-center`}>
      <p className={`${lightTextColor} text-sm`}>
        Your salary is above our estimate for
      </p>
      <div className="flex items-baseline justify-center gap-2 my-2">
        <CountUpAnimation
          value={count}
          suffix=""
          className="text-6xl font-extrabold text-white leading-none"
        />
        <span className={`${lightTextColor} text-2xl font-bold`}>of 42 countries</span>
      </div>
      <p className={`${lightTextColor} text-sm`}>
        {occupationTitle}, national estimates. Not a ranking of individual people.
      </p>
    </div>
  );
}

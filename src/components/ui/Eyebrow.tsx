import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  tone?: "accent" | "ink";
  className?: string;
};

const tones = {
  accent: "border-accent text-accent",
  ink: "border-ink text-ink",
};

export function Eyebrow({ children, tone = "accent", className = "" }: Props) {
  return (
    <span
      className={`inline-flex w-fit rounded-pill border px-sm py-[6px] font-display text-[16px] font-semibold uppercase tracking-[0.2px] ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

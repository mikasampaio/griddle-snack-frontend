import { Check } from "@phosphor-icons/react";
import { Fragment } from "react";

// Stepper horizontal: círculos numerados ligados por linha (concluído/atual/futuro).
export function Stepper({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <ol className="mx-auto flex w-full max-w-[560px] items-center">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <Fragment key={label}>
            <li className="flex shrink-0 items-center gap-2xs">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full font-display text-[15px] font-bold transition-colors ${
                  done || active
                    ? "bg-accent text-cream"
                    : "border-2 border-ink/20 text-ink/40"
                }`}
              >
                {done ? <Check size={16} weight="bold" /> : i + 1}
              </span>
              <span
                className={`font-body text-[14px] ${active ? "font-semibold text-ink" : "text-ink/50"}`}
              >
                {label}
              </span>
            </li>
            {i < steps.length - 1 && (
              <span
                className={`mx-sm h-px flex-1 ${done ? "bg-accent" : "bg-ink/15"}`}
              />
            )}
          </Fragment>
        );
      })}
    </ol>
  );
}

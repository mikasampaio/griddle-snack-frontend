import { Star } from "@phosphor-icons/react";

type Props = {
  value: number | null;
  onChange?: (value: number) => void;
};

export function Rating({ value, onChange }: Props) {
  return (
    <div
      className="flex items-center gap-1"
      aria-label={value === null ? "Sem avaliações" : `${value} de 5 estrelas`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const icon = (
          <Star
            key={star}
            size={24}
            weight={
              value !== null && star <= Math.round(value) ? "fill" : "regular"
            }
          />
        );
        return onChange ? (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`${star} estrela${star > 1 ? "s" : ""}`}
            className="text-accent"
          >
            {icon}
          </button>
        ) : (
          <span key={star} className="text-accent">
            {icon}
          </span>
        );
      })}
    </div>
  );
}

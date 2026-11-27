import { ArrowRight, User } from "@phosphor-icons/react";
import { FaStar } from "react-icons/fa";
import { defaultSettings, useSettings } from "../../hooks/useSettings";
import { Button } from "../ui/BrandButton";
import { Eyebrow } from "../ui/Eyebrow";

export function Deals() {
  const { reviews } = useSettings().data ?? defaultSettings;

  return (
    <section
      id="avaliacoes"
      data-node-id="37:1181"
      className="flex justify-center bg-cream px-6 py-[100px] md:px-2xl"
    >
      <div className="flex w-full max-w-container flex-col gap-[42px]">
        {/* Cabeçalho */}
        <div className="flex flex-col items-start justify-between gap-md md:flex-row md:items-end">
          <div className="flex flex-col gap-sm">
            <Eyebrow>Avaliações</Eyebrow>
            <h2 className="font-display text-[clamp(40px,6vw,64px)] font-black leading-[1] tracking-[-0.8px] text-ink">
              Falando sério
            </h2>
          </div>
          <div className="flex flex-col items-start gap-sm md:items-end">
            <p className="max-w-[335px] font-body text-[16px] leading-[1.5] text-ink/80">
              As pessoas adoram o que fazemos. Veja o que elas estão dizendo.
            </p>
            <Button
              href="#menu"
              variant="accent"
              icon={<ArrowRight size={24} />}
            >
              Pedir Agora
            </Button>
          </div>
        </div>

        {/* Cards de avaliação */}
        <div className="grid grid-cols-1 gap-md md:grid-cols-3">
          {reviews.map((review, i) => {
            const dark = i % 2 === 0;
            return (
              <figure
                key={`${review.name}-${i}`}
                className={`flex flex-col gap-[28px] rounded-[28px] p-[30px] ${
                  dark ? "bg-ink" : "bg-accent"
                }`}
              >
                <div
                  className={`flex gap-3xs ${dark ? "text-accent" : "text-cream"}`}
                >
                  {[1, 2, 3, 4, 5].map((s) => (
                    <FaStar
                      key={s}
                      size={16}
                      className={s <= (review.rating ?? 5) ? "" : "opacity-30"}
                    />
                  ))}
                </div>
                <blockquote className="font-display text-[24px] font-bold leading-[1.2] tracking-[-0.4px] text-cream">
                  {review.quote}
                </blockquote>
                <figcaption className="flex items-center gap-md">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cream/20 text-cream">
                    <User size={24} weight="fill" />
                  </span>
                  <span className="font-body text-[16px] text-cream">
                    {review.name}
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

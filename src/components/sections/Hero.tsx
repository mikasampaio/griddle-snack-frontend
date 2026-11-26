import { ArrowRight } from "@phosphor-icons/react";
import heroBg from "../../assets/hero-bg.png";
import { Button } from "../ui/BrandButton";

export function Hero() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-accent"
      data-node-id="37:957"
    >
      {/* Background composite + fade to black */}
      <div aria-hidden className="absolute inset-0">
        <img
          src={heroBg}
          alt=""
          className="h-full w-full object-cover object-bottom"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent from-50% to-ink" />
      </div>

      <div className="relative mx-auto flex min-h-[640px] max-w-container flex-col justify-end px-6 pb-5xl pt-6xl sm:min-h-[760px] lg:min-h-[860px]">
        <div className="flex flex-col items-start gap-xl lg:flex-row lg:items-end lg:justify-between">
          <h1 className="text-cream [font-size:clamp(56px,9vw,118px)] [line-height:0.86] [letter-spacing:-1.18px]">
            Feito
            <br />
            na chapa.
          </h1>

          <div className="flex max-w-[400px] flex-col gap-sm">
            <p className="font-body text-[16px] leading-[1.5] text-cream">
              Pão macio, carne suculenta e ingredientes escolhidos a dedo.
              Comida de rua com capricho de cozinha de verdade — feita na hora,
              só pra você.
            </p>
            <div className="flex flex-wrap items-center gap-xs">
              <Button
                href="#menu"
                variant="primary"
                icon={<ArrowRight size={24} />}
              >
                Pedir Agora
              </Button>
              <Button href="#sobre" variant="ghost" className="py-[15px]">
                Ver detalhes
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { ArrowRight } from "@phosphor-icons/react";
import {
  type MotionValue,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef } from "react";
import cardLeft from "../../assets/about/card-left.jpeg";
import cardRight from "../../assets/about/card-right.png";
import { Button } from "../ui/BrandButton";
import { Eyebrow } from "../ui/Eyebrow";

const TEXT =
  "No Griddle Snack, cada hambúrguer nasce na chapa quente — pão macio, carne suculenta e ingredientes escolhidos a dedo. Unimos o sabor da comida de rua com o capricho de uma cozinha de verdade, pra transformar cada mordida em experiência.";

function Word({
  word,
  progress,
  range,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const color = useTransform(progress, range, ["#c9c6bd", "#111111"]);
  return <motion.span style={{ color }}>{word} </motion.span>;
}

export function Sobre() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "start 0.25"],
  });

  const words = TEXT.split(" ");
  const leftRot = useTransform(scrollYProgress, [0, 1], [0, -10]);
  const rightRot = useTransform(scrollYProgress, [0, 1], [0, 10]);

  return (
    <section
      id="sobre"
      data-node-id="37:982"
      className="flex justify-center bg-white px-6 py-5xl md:px-2xl"
    >
      <div
        ref={ref}
        className="flex w-full max-w-container items-stretch gap-xl"
      >
        {/* Foto esquerda (base) */}
        <div className="hidden shrink-0 items-end lg:flex">
          <motion.img
            src={cardLeft}
            alt=""
            style={{ rotate: leftRot }}
            className="h-[240px] w-[200px] rounded-[20px] object-cover shadow-lg"
          />
        </div>

        <div className="flex flex-1 flex-col items-center gap-xl text-center">
          <div className="flex flex-col items-center gap-sm">
            <Eyebrow>Sobre nós</Eyebrow>
            <h2 className="font-display text-[clamp(28px,4vw,40px)] font-black leading-[1.1] tracking-[-0.3px]">
              {words.map((word, i) => (
                <Word
                  key={`${i}-${word}`}
                  word={word}
                  progress={scrollYProgress}
                  range={[i / words.length, (i + 1) / words.length]}
                />
              ))}
            </h2>
          </div>
          <Button href="#menu" variant="accent" icon={<ArrowRight size={24} />}>
            Ver cardápio
          </Button>
        </div>

        {/* Foto direita (topo) */}
        <div className="hidden shrink-0 items-start lg:flex">
          <motion.img
            src={cardRight}
            alt=""
            style={{ rotate: rightRot }}
            className="h-[240px] w-[200px] rounded-[20px] object-cover shadow-lg"
          />
        </div>
      </div>
    </section>
  );
}

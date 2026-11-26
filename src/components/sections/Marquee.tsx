import burger from "../../assets/marquee/burger.svg";
import chicken from "../../assets/marquee/chicken.svg";
import fries from "../../assets/marquee/french-fries.svg";
import milkshake from "../../assets/marquee/milkshake.svg";
import pizza from "../../assets/marquee/pizza.svg";
import sandwich from "../../assets/marquee/sandwich.svg";

const items = [
  { word: "Sanduíche", icon: sandwich },
  { word: "Pizza", icon: pizza },
  { word: "Frango", icon: chicken },
  { word: "Batata frita", icon: fries },
  { word: "Hambúrger", icon: burger },
  { word: "MilkShake", icon: milkshake },
];

// Repetido o bastante para cada grupo cobrir a faixa — o loop (translateX -50%) fica contínuo.
const group = Array.from({ length: 3 }).flatMap((_, r) =>
  items.map((item) => ({ key: `${r}-${item.word}`, ...item })),
);

type BandProps = {
  bg: string;
  rotate: string;
  reverse?: boolean;
};

function Band({ bg, rotate, reverse }: BandProps) {
  return (
    <div
      className={`absolute left-1/2 w-[160%] -translate-x-1/2 overflow-hidden py-3 ${rotate} ${bg}`}
    >
      <div
        className={`flex w-max ${reverse ? "animate-marquee-rev" : "animate-marquee"}`}
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 items-center"
          >
            {group.map((item) => (
              <span key={`${copy}-${item.key}`} className="flex items-center">
                <img
                  src={item.icon}
                  alt=""
                  className="mx-[23px] h-[48px] w-auto"
                />
                <span className="whitespace-nowrap font-display text-[42px] font-semibold text-cream">
                  {item.word}
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Marquee() {
  return (
    <section
      data-node-id="45:2206"
      aria-label="Nossas especialidades"
      className="relative h-[150px] overflow-hidden bg-white"
    >
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
        <div className="relative h-[80px]">
          <Band bg="bg-accent" rotate="rotate-[-2deg]" />
          <Band bg="bg-ink" rotate="rotate-[2deg]" reverse />
        </div>
      </div>
    </section>
  );
}

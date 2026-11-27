import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { FaStar } from "react-icons/fa";
import { FiMessageCircle, FiPlay, FiThumbsUp } from "react-icons/fi";
import story1 from "../../assets/stories/story-1.jpeg";
import story2 from "../../assets/stories/story-2.jpeg";
import story3 from "../../assets/stories/story-3.jpeg";
import story4 from "../../assets/stories/story-4.jpeg";
import story5 from "../../assets/stories/story-5.jpeg";
import { Eyebrow } from "../ui/Eyebrow";

// Métricas mockadas no design; imagens reais em /assets/stories.
const stories = [story1, story2, story3, story4, story5].map((image, i) => ({
  id: i,
  image,
  title: "Onde a arte do sabor encontra o coração",
  likes: "7m curtidas",
  comments: "10k comentários",
}));

// Duplicados para o loop sempre ter overflow (senão em telas largas tudo cabe e para).
const slides = [...stories, ...stories];

export function Story() {
  const [emblaRef] = useEmblaCarousel({ loop: true, align: "start" }, [
    Autoplay({ delay: 2500, stopOnInteraction: false }),
  ]);

  return (
    <section
      data-node-id="42:367"
      className="flex flex-col items-center gap-4xl bg-white py-5xl"
    >
      <div className="flex max-w-[900px] flex-col items-center gap-sm px-6 text-center">
        <Eyebrow>Stories da Griddle Snack</Eyebrow>
        <h2 className="font-display text-[clamp(40px,6vw,64px)] font-black leading-[1] tracking-[-0.8px] text-ink">
          Um gostinho do Griddle
        </h2>
        <p className="font-body text-[16px] leading-[1.5] text-ink/60">
          Nossos stories mostram mais que comida — contam histórias de capricho,
          equipe e o prazer de criar sabores que conectam pessoas.
        </p>
      </div>

      <div ref={emblaRef} className="w-full overflow-hidden px-6">
        <div className="flex">
          {slides.map((story, i) => (
            <article
              key={`${story.id}-${i}`}
              className="mr-md flex min-w-0 shrink-0 basis-[280px] flex-col gap-md sm:basis-[320px]"
            >
              <div className="relative h-[320px] overflow-hidden rounded-[28px]">
                <img
                  src={story.image}
                  alt=""
                  className="h-full w-full object-cover"
                />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-accent shadow-md">
                    <FiPlay size={24} className="translate-x-[2px]" />
                  </span>
                </span>
              </div>

              <div className="flex flex-col gap-sm">
                <h3 className="font-display text-[32px] font-black uppercase leading-[38px] tracking-[-0.3px] text-ink">
                  {story.title}
                </h3>
                <div className="flex gap-3xs text-accent">
                  {["1", "2", "3", "4", "5"].map((s) => (
                    <FaStar key={s} size={16} />
                  ))}
                </div>
                <div className="flex gap-md text-[14px] text-ink">
                  <span className="flex items-center gap-3xs">
                    <FiThumbsUp size={20} /> {story.likes}
                  </span>
                  <span className="flex items-center gap-3xs">
                    <FiMessageCircle size={20} /> {story.comments}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

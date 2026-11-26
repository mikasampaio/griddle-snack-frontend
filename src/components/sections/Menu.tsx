import { useEffect, useMemo, useRef, useState } from "react";
import { useCart } from "../../contexts/CartContext";
import { useCategories, useProducts } from "../../hooks/useCatalog";
import { Eyebrow } from "../ui/Eyebrow";
import { ProductCard } from "../ui/ProductCard";

export function Menu() {
  const categories = useCategories();
  const products = useProducts();
  const { addProduct } = useCart();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<number | null>(null);

  // Grupos = categorias que têm produtos, na ordem das categorias.
  const groups = useMemo(() => {
    const cats = categories.data ?? [];
    const prods = products.data ?? [];
    return cats
      .map((c) => ({
        id: c.id,
        name: c.name,
        products: prods.filter((p) => p.category?.id === c.id),
      }))
      .filter((g) => g.products.length > 0);
  }, [categories.data, products.data]);

  // Scrollspy: destaca a categoria do grupo visível.
  useEffect(() => {
    if (groups.length === 0) return;
    const els =
      sectionRef.current?.querySelectorAll<HTMLElement>("[data-group]");
    if (!els?.length) return;
    setActiveId((prev) => prev ?? Number(els[0].dataset.group));

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(Number((entry.target as HTMLElement).dataset.group));
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const el of els) observer.observe(el);
    return () => observer.disconnect();
  }, [groups]);

  const scrollTo = (id: number) => {
    sectionRef.current
      ?.querySelector(`[data-group="${id}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      ref={sectionRef}
      id="menu"
      data-node-id="37:1003"
      className="bg-[#FFFFF7] px-6 pb-6xl pt-5xl md:px-2xl"
    >
      <div className="mx-auto flex w-full max-w-container flex-col gap-xl">
        {/* Cabeçalho */}
        <div className="flex flex-col items-center justify-between gap-md text-center sm:flex-row sm:items-end sm:text-left">
          <div className="flex flex-col items-center gap-sm sm:items-start">
            <Eyebrow tone="ink">Menu</Eyebrow>
            <h2 className="font-display text-[clamp(40px,6vw,64px)] font-black leading-[1] tracking-[-0.8px] text-ink">
              Escolha seu desejo
            </h2>
          </div>
          <p className="max-w-[335px] font-body text-[16px] leading-[1.5] text-ink/80">
            Cada mordida é diferente. Escolha sua categoria e se delicie.
          </p>
        </div>

        {/* Nav de categorias — sticky, acompanha o scroll */}
        {groups.length > 0 && (
          <div className="sticky top-[120px] z-20 py-md">
            <div className="flex gap-[10px] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:justify-center sm:overflow-visible">
              {groups.map((group) => (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => scrollTo(group.id)}
                  className={`shrink-0 rounded-pill border px-md pb-[10px] pt-xs font-display text-[16px] font-medium transition-colors ${
                    group.id === activeId
                      ? "border-accent bg-accent text-cream"
                      : "border-ink bg-cream text-ink hover:bg-ink/5"
                  }`}
                >
                  {group.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {products.isLoading && (
          <p className="py-xl font-body text-ink/50">Carregando cardápio…</p>
        )}
        {products.isError && (
          <p className="py-xl font-body text-accent">
            Não foi possível carregar o cardápio. Verifique se a API está no ar.
          </p>
        )}
        {products.isSuccess && groups.length === 0 && (
          <p className="py-xl font-body text-ink/50">
            Nenhum produto cadastrado ainda.
          </p>
        )}

        {/* Grupos de produtos */}
        <div className="flex flex-col gap-2xl">
          {groups.map((group) => (
            <div
              key={group.id}
              data-group={group.id}
              className="flex scroll-mt-[210px] flex-col gap-sm"
            >
              <h3 className="font-display text-heading-l font-black tracking-[-0.5px] text-ink">
                {group.name}
              </h3>
              <div className="-mr-6 flex snap-x gap-[20px] overflow-x-auto pb-sm pr-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*]:!w-[280px] [&>*]:shrink-0 [&>*]:snap-start sm:mr-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pr-0 sm:[&>*]:!w-full lg:grid-cols-3">
                {group.products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onOrder={addProduct}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

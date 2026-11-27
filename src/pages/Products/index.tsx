import { useMemo, useState } from "react";
import { Navbar } from "../../components/layout/Navbar";
import { ProductCard } from "../../components/ui/ProductCard";
import { useCart } from "../../contexts/CartContext";
import { useCategories, useProducts } from "../../hooks/useCatalog";

const ALL = "all";
type TabId = number | typeof ALL;

export default function Products() {
  const categories = useCategories();
  const products = useProducts();
  const { addProduct } = useCart();
  const [active, setActive] = useState<TabId>(ALL);

  const tabs = useMemo(() => {
    const cats = (categories.data ?? []).map((c) => ({
      id: c.id as TabId,
      name: c.name,
    }));
    return [{ id: ALL as TabId, name: "Todos" }, ...cats];
  }, [categories.data]);

  const list = useMemo(() => {
    const all = products.data ?? [];
    return active === ALL ? all : all.filter((p) => p.category?.id === active);
  }, [products.data, active]);

  return (
    <div className="min-h-screen bg-[#FFFFF7]">
      <Navbar />
      <main className="mx-auto flex max-w-container flex-col gap-xl px-6 py-2xl">
        <h1 className="font-display text-heading-m font-black text-ink">
          Cardápio
        </h1>

        <div className="flex flex-wrap gap-[10px]">
          {tabs.map((tab) => (
            <button
              key={String(tab.id)}
              type="button"
              onClick={() => setActive(tab.id)}
              className={`rounded-pill border px-md pb-[10px] pt-xs font-display text-[16px] font-medium transition-colors ${
                tab.id === active
                  ? "border-cream bg-accent text-cream"
                  : "border-ink bg-transparent text-ink hover:bg-ink/5"
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>

        {products.isLoading && (
          <p className="py-xl font-body text-ink/50">Carregando cardápio…</p>
        )}
        {products.isError && (
          <p className="py-xl font-body text-accent">
            Não foi possível carregar o cardápio. Verifique se a API está no ar.
          </p>
        )}
        {products.isSuccess && list.length === 0 && (
          <p className="py-xl font-body text-ink/50">
            Nenhum item nesta categoria.
          </p>
        )}

        {list.length > 0 && (
          <div className="grid grid-cols-1 gap-xl sm:grid-cols-2 lg:grid-cols-3">
            {list.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOrder={addProduct}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

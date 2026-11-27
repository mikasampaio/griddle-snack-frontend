import { ArrowLeft, Minus, Plus } from "@phosphor-icons/react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Navbar } from "../../components/layout/Navbar";
import { Footer } from "../../components/sections/Footer";
import { Menu } from "../../components/sections/Menu";
import { Rating } from "../../components/ui/Rating";
import { useCart } from "../../contexts/CartContext";
import { useToast } from "../../contexts/ToastContext";
import { useProduct } from "../../hooks/useCatalog";
import { formatCurrency } from "../../utils/formatCurrency";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = Number(id);
  const product = useProduct(productId);
  const { addProduct } = useCart();
  const toast = useToast();
  const [quantity, setQuantity] = useState(1);

  if (!Number.isInteger(productId) || productId < 1) {
    return (
      <div className="min-h-screen bg-cream">
        <Navbar />
        <main className="mx-auto max-w-container px-6 py-2xl text-accent">
          Produto não encontrado.
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="mx-auto flex max-w-container flex-col gap-xl px-6 py-2xl">
        <Link
          to="/produtos"
          className="flex items-center gap-2xs font-body text-accent"
        >
          <ArrowLeft size={18} weight="bold" /> Voltar ao cardápio
        </Link>
        {product.isLoading && (
          <p className="text-ink/50">Carregando produto…</p>
        )}
        {product.isError && (
          <p className="text-accent">Não foi possível carregar o produto.</p>
        )}
        {product.data && (
          <div className="grid gap-xl md:grid-cols-2">
            <img
              src={product.data.url}
              alt={product.data.name}
              className="aspect-square w-full rounded-[28px] object-cover"
            />
            <div className="flex flex-col gap-md">
              <div>
                <h1 className="font-display text-heading-m font-black text-ink">
                  {product.data.name}
                </h1>
                <p className="flex items-baseline gap-sm font-display font-bold text-accent">
                  {product.data.priceFinal < product.data.price && (
                    <span className="text-[20px] text-ink/40 line-through">
                      {formatCurrency(product.data.price)}
                    </span>
                  )}
                  <span className="text-[32px]">
                    {formatCurrency(product.data.priceFinal)}
                  </span>
                </p>
              </div>
              <p className="whitespace-pre-wrap font-body text-ink/80">
                {product.data.description || "Sem descrição disponível."}
              </p>
              <div>
                <h2 className="font-display text-[20px] font-semibold text-ink">
                  Ingredientes
                </h2>
                {product.data.ingredients?.length ? (
                  <ul className="list-inside list-disc font-body text-ink/80">
                    {[...new Set(product.data.ingredients)].map((ingredient) => (
                      <li key={ingredient}>{ingredient}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="font-body text-ink/50">
                    Ingredientes não informados.
                  </p>
                )}
              </div>
              <div className="flex items-center gap-sm">
                <Rating value={product.data.averageRating} />
                <span className="font-body text-ink/70">
                  {product.data.averageRating === null
                    ? "Sem avaliações"
                    : `${product.data.averageRating.toFixed(1)} · ${product.data.reviewCount} ${product.data.reviewCount === 1 ? "avaliação" : "avaliações"}`}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-md">
                <div className="flex items-center gap-2xs">
                  <button
                    type="button"
                    aria-label="Diminuir quantidade"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-ink/15 text-ink hover:bg-ink/5"
                  >
                    <Minus size={18} />
                  </button>
                  <span className="w-8 text-center font-display text-[18px] font-semibold text-ink">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Aumentar quantidade"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-ink/15 text-ink hover:bg-ink/5"
                  >
                    <Plus size={18} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    for (let i = 0; i < quantity; i++) addProduct(product.data);
                    toast(
                      "success",
                      `${quantity}x ${product.data.name} no carrinho!`,
                    );
                    setQuantity(1);
                  }}
                  className="rounded-xl bg-accent px-6 py-3 font-display font-semibold text-cream hover:bg-accent/90"
                >
                  Adicionar ao carrinho
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Menu />
      <Footer />
    </div>
  );
}

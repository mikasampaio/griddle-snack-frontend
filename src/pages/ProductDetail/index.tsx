import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Navbar } from "../../components/layout/Navbar";
import { Rating } from "../../components/ui/Rating";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { useProduct } from "../../hooks/useCatalog";
import {
  useCreateReview,
  useDeleteReview,
  useReviews,
  useUpdateReview,
} from "../../hooks/useReviews";
import { formatCurrency } from "../../utils/formatCurrency";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = Number(id);
  const product = useProduct(productId);
  const reviews = useReviews(productId);
  const { user } = useAuth();
  const { addProduct } = useCart();
  const createReview = useCreateReview(productId);
  const updateReview = useUpdateReview(productId);
  const deleteReview = useDeleteReview(productId);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(false);
  const [added, setAdded] = useState(false);
  const ownReview = reviews.data?.find((review) => review.user_id === user?.id);
  const saving =
    createReview.isPending || updateReview.isPending || deleteReview.isPending;

  const saveReview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = { rating, comment: comment.trim() };
    if (ownReview) {
      updateReview.mutate(
        { id: ownReview.id, input },
        { onSuccess: () => setEditing(false) },
      );
    } else {
      createReview.mutate(input, { onSuccess: () => setComment("") });
    }
  };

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
        <Link to="/produtos" className="font-body text-accent">
          ← Voltar ao cardápio
        </Link>
        {product.isLoading && (
          <p className="text-ink/50">Carregando produto…</p>
        )}
        {product.isError && (
          <p className="text-accent">Não foi possível carregar o produto.</p>
        )}
        {product.data && (
          <>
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
                      {[...new Set(product.data.ingredients)].map(
                        (ingredient) => (
                          <li key={ingredient}>{ingredient}</li>
                        ),
                      )}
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
                <button
                  type="button"
                  onClick={() => {
                    addProduct(product.data);
                    setAdded(true);
                  }}
                  className="self-start rounded-xl bg-accent px-6 py-3 font-display font-semibold text-cream"
                >
                  Adicionar ao carrinho
                </button>
                {added && (
                  <output className="font-body text-ink/70">
                    Adicionado ao carrinho.
                  </output>
                )}
              </div>
            </div>
            <section className="flex max-w-[760px] flex-col gap-md">
              <h2 className="font-display text-heading-s font-bold text-ink">
                Avaliações
              </h2>
              {reviews.isLoading && (
                <p className="text-ink/50">Carregando avaliações…</p>
              )}
              {reviews.isError && (
                <p className="text-accent">
                  Não foi possível carregar as avaliações.
                </p>
              )}
              {deleteReview.isError && (
                <p className="text-accent">
                  Não foi possível excluir a avaliação. Tente novamente.
                </p>
              )}
              {reviews.isSuccess && reviews.data.length === 0 && (
                <p className="text-ink/50">
                  Este produto ainda não recebeu avaliações.
                </p>
              )}
              {reviews.data?.map((review) => (
                <article
                  key={review.id}
                  className="rounded-xl border border-ink/10 p-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-sm">
                    <div>
                      <p className="font-display font-semibold text-ink">
                        {review.user.name}
                      </p>
                      <Rating value={review.rating} />
                    </div>
                    <span className="font-body text-[13px] text-ink/50">
                      {new Date(review.createdAt).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="mt-sm whitespace-pre-wrap font-body text-ink/80">
                      {review.comment}
                    </p>
                  )}
                  {user?.id === review.user_id && (
                    <div className="mt-sm flex gap-sm">
                      <button
                        type="button"
                        onClick={() => {
                          setRating(review.rating);
                          setComment(review.comment ?? "");
                          setEditing(true);
                        }}
                        className="text-accent"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => deleteReview.mutate(review.id)}
                        className="text-accent"
                      >
                        Excluir
                      </button>
                    </div>
                  )}
                </article>
              ))}
              {user && reviews.isSuccess && (!ownReview || editing) && (
                <form
                  onSubmit={saveReview}
                  className="flex flex-col gap-sm rounded-xl border border-ink/10 p-md"
                >
                  <h3 className="font-display text-[20px] font-semibold text-ink">
                    {editing ? "Editar avaliação" : "Avalie este produto"}
                  </h3>
                  <Rating value={rating} onChange={setRating} />
                  <label className="flex flex-col gap-2xs font-body text-ink">
                    Comentário (opcional)
                    <textarea
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      rows={3}
                      className="rounded-xl border border-ink/20 bg-white p-3"
                    />
                  </label>
                  {(createReview.isError || updateReview.isError) && (
                    <p className="text-accent">
                      Não foi possível salvar a avaliação. Tente novamente.
                    </p>
                  )}
                  <div className="flex gap-sm">
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-xl bg-accent px-5 py-3 font-display font-semibold text-cream"
                    >
                      {saving ? "Salvando…" : "Salvar avaliação"}
                    </button>
                    {editing && (
                      <button
                        type="button"
                        onClick={() => setEditing(false)}
                        className="text-ink"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              )}
              {!user && reviews.isSuccess && (
                <p className="font-body text-ink/70">
                  <Link to="/login" className="text-accent underline">
                    Entre na sua conta
                  </Link>{" "}
                  para avaliar.
                </p>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

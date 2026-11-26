import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "../../components/layout/Navbar";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { useCreateOrder } from "../../hooks/useOrders";
import { formatCurrency } from "../../utils/formatCurrency";

const DELIVERY_FEE = 5;

export default function Cart() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, increase, decrease, remove, totalPrice, clear } = useCart();
  const createOrder = useCreateOrder();

  const finishOrder = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    const payload = items.map((p) => ({ id: p.id, quantity: p.quantity }));
    createOrder.mutate(payload, { onSuccess: () => clear() });
  };

  if (createOrder.isSuccess) {
    return (
      <div className="min-h-screen bg-cream">
        <Navbar />
        <main className="mx-auto flex max-w-container flex-col items-center gap-md px-6 py-6xl text-center">
          <h1 className="font-display text-heading-l font-black text-ink">
            Pedido realizado! 🍔
          </h1>
          <p className="font-body text-ink/70">
            Já estamos preparando tudo na chapa. Você pode acompanhar pelo
            cardápio.
          </p>
          <Link
            to="/produtos"
            className="rounded-xl bg-accent px-6 py-3 font-display text-[18px] font-semibold text-cream hover:bg-accent/90"
          >
            Voltar ao cardápio
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="mx-auto flex max-w-container flex-col gap-xl px-6 py-2xl lg:flex-row">
        {/* Itens */}
        <section className="flex-1">
          <h1 className="mb-xl font-display text-heading-m font-black text-ink">
            Seu carrinho
          </h1>

          {items.length === 0 ? (
            <div className="flex flex-col items-start gap-md">
              <p className="font-body text-ink/60">Seu carrinho está vazio.</p>
              <Link
                to="/produtos"
                className="rounded-xl bg-accent px-6 py-3 font-display text-[18px] font-semibold text-cream hover:bg-accent/90"
              >
                Ver cardápio
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-sm">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-md rounded-2xl bg-white p-sm"
                >
                  <img
                    src={item.url}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-display text-[18px] font-semibold text-ink">
                      {item.name}
                    </p>
                    <p className="font-display text-[18px] font-semibold text-accent">
                      {item.priceFinal < item.price && (
                        <span className="mr-xs text-[14px] font-normal text-ink/40 line-through">
                          {formatCurrency(item.price)}
                        </span>
                      )}
                      {formatCurrency(item.priceFinal)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2xs">
                    <button
                      type="button"
                      aria-label="Diminuir"
                      onClick={() => decrease(item.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink/15 text-ink hover:bg-ink/5"
                    >
                      <FiMinus size={16} />
                    </button>
                    <span className="w-6 text-center font-display font-semibold text-ink">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Aumentar"
                      onClick={() => increase(item.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink/15 text-ink hover:bg-ink/5"
                    >
                      <FiPlus size={16} />
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label="Remover"
                    onClick={() => remove(item.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-ink/50 hover:text-accent"
                  >
                    <FiTrash2 size={18} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Resumo */}
        {items.length > 0 && (
          <aside className="h-fit w-full rounded-2xl bg-white p-xl lg:w-[360px]">
            <h2 className="font-display text-[24px] font-black text-ink">
              Resumo da compra
            </h2>
            <div className="my-md h-px bg-ink/10" />
            <dl className="flex flex-col gap-xs font-body text-ink">
              <div className="flex justify-between">
                <dt>Produtos</dt>
                <dd>{formatCurrency(totalPrice)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Frete</dt>
                <dd>{formatCurrency(DELIVERY_FEE)}</dd>
              </div>
              <div className="flex justify-between font-display text-[20px] font-semibold">
                <dt>Total</dt>
                <dd>{formatCurrency(totalPrice + DELIVERY_FEE)}</dd>
              </div>
            </dl>

            {createOrder.isError && (
              <p className="mt-md rounded-xl bg-accent/10 px-4 py-3 text-[14px] text-accent">
                Não foi possível finalizar. Tente novamente.
              </p>
            )}

            <button
              type="button"
              onClick={finishOrder}
              disabled={createOrder.isPending}
              className="mt-md w-full rounded-xl bg-accent px-6 py-3 font-display text-[20px] font-semibold text-cream hover:bg-accent/90 disabled:opacity-60"
            >
              {createOrder.isPending
                ? "Finalizando..."
                : user
                  ? "Finalizar a compra"
                  : "Entrar para finalizar"}
            </button>
          </aside>
        )}
      </main>
    </div>
  );
}

import { FiMinus, FiPlus, FiShoppingCart, FiTrash2 } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "../../components/layout/Navbar";
import { useCart } from "../../contexts/CartContext";
import { DELIVERY_FEE } from "../../hooks/useOrders";
import { formatCurrency } from "../../utils/formatCurrency";

export default function Cart() {
  const navigate = useNavigate();
  const { items, increase, decrease, remove, totalPrice } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-cream">
        <Navbar />
        <main className="mx-auto flex max-w-container flex-col gap-xl px-6 py-2xl">
          <h1 className="font-display text-heading-m font-black text-ink">
            Seu carrinho
          </h1>
          <div className="flex flex-col items-center gap-md rounded-2xl bg-white px-6 py-4xl text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/10 text-accent">
              <FiShoppingCart size={28} />
            </span>
            <div>
              <p className="font-display text-[20px] font-bold text-ink">
                Seu carrinho está vazio
              </p>
              <p className="font-body text-ink/60">
                Adicione itens do cardápio para começar seu pedido.
              </p>
            </div>
            <Link
              to="/produtos"
              className="rounded-xl bg-accent px-6 py-3 font-display text-[18px] font-semibold text-cream hover:bg-accent/90"
            >
              Ver cardápio
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="mx-auto flex max-w-container flex-col gap-xl px-6 py-2xl lg:flex-row lg:items-start">
        <section className="flex-1">
          <h1 className="mb-xl font-display text-heading-m font-black text-ink">
            Seu carrinho
          </h1>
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
        </section>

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
          <button
            type="button"
            onClick={() => navigate("/checkout")}
            className="mt-md w-full rounded-xl bg-accent px-6 py-3 font-display text-[18px] font-semibold text-cream hover:bg-accent/90"
          >
            Finalizar compra
          </button>
          <Link
            to="/produtos"
            className="mt-sm block text-center font-body text-[14px] text-ink/60 hover:text-ink"
          >
            Continuar comprando
          </Link>
        </aside>
      </main>
    </div>
  );
}

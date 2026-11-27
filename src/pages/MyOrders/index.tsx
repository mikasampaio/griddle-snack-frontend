import { ArrowRight, Receipt } from "@phosphor-icons/react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "../../components/layout/Navbar";
import { Footer } from "../../components/sections/Footer";
import { type Order, DELIVERY_FEE, useMyOrders } from "../../hooks/useOrders";
import { formatCurrency } from "../../utils/formatCurrency";

function statusBadge(status: string) {
  if (status === "Pedido finalizado") return "bg-green-100 text-green-700";
  if (status === "Cancelado") return "bg-accent/10 text-accent";
  return "bg-amber-100 text-amber-700";
}

const TABS: { id: string; label: string; match: (o: Order) => boolean }[] = [
  { id: "todos", label: "Todos", match: () => true },
  {
    id: "andamento",
    label: "Em andamento",
    match: (o) => o.status === "Pedido realizado" || o.status === "Em preparação",
  },
  {
    id: "concluidos",
    label: "Concluídos",
    match: (o) => o.status === "Pedido finalizado",
  },
  {
    id: "cancelados",
    label: "Cancelados",
    match: (o) => o.status === "Cancelado",
  },
];

export default function MyOrders() {
  const orders = useMyOrders();
  const [tab, setTab] = useState("todos");
  const activeTab = TABS.find((t) => t.id === tab) ?? TABS[0];
  const list = (orders.data ?? []).filter(activeTab.match);

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="mx-auto flex max-w-container flex-col gap-md px-6 py-2xl">
        <h1 className="font-display text-heading-m font-black text-ink">
          Meus pedidos
        </h1>

        {orders.isSuccess && orders.data.length > 0 && (
          <div className="flex gap-2xs overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`shrink-0 rounded-full px-md py-2xs font-body text-[14px] font-medium transition-colors ${
                  t.id === tab
                    ? "bg-accent text-cream"
                    : "bg-white text-ink/60 hover:text-ink"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        {orders.isLoading && <p className="text-ink/50">Carregando pedidos…</p>}
        {orders.isError && (
          <p className="text-accent">Não foi possível carregar seus pedidos.</p>
        )}
        {orders.isSuccess && orders.data.length === 0 && (
          <div className="flex flex-col items-start gap-md rounded-2xl bg-white p-xl">
            <p className="font-body text-ink/60">
              Você ainda não fez nenhum pedido.
            </p>
            <Link
              to="/produtos"
              className="rounded-xl bg-accent px-6 py-3 font-display text-[18px] font-semibold text-cream hover:bg-accent/90"
            >
              Ver cardápio
            </Link>
          </div>
        )}
        {orders.isSuccess && orders.data.length > 0 && list.length === 0 && (
          <p className="rounded-2xl bg-white p-xl font-body text-ink/60">
            Nenhum pedido nesta categoria.
          </p>
        )}

        <ul className="flex flex-col gap-md">
          {list.map((order) => {
            const total =
              order.products.reduce((acc, p) => acc + p.price * p.quantity, 0) +
              DELIVERY_FEE;
            const count = order.products.reduce((n, p) => n + p.quantity, 0);
            return (
              <li key={order._id}>
                <Link
                  to={`/pedido/${order._id}`}
                  className="flex flex-wrap items-center gap-md rounded-2xl bg-white p-xl transition-shadow hover:shadow-md"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                    <Receipt size={22} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-sm">
                      <p className="font-display text-[18px] font-bold text-ink">
                        Pedido #{order._id.slice(-6)}
                      </p>
                      <span
                        className={`rounded-full px-sm py-3xs font-body text-[12px] font-semibold ${statusBadge(order.status)}`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="font-body text-[14px] text-ink/50">
                      {new Date(order.createdAt).toLocaleString("pt-BR", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      · {count} {count === 1 ? "item" : "itens"}
                    </p>
                  </div>
                  <div className="flex items-center gap-sm">
                    <span className="font-display text-[18px] font-semibold text-ink">
                      {formatCurrency(total)}
                    </span>
                    <ArrowRight size={18} className="text-ink/40" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
      <Footer />
    </div>
  );
}

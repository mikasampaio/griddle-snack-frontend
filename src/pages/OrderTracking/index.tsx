import {
  ArrowLeft,
  CookingPot,
  CreditCard,
  EnvelopeSimple,
  type Icon,
  MapPin,
  Phone,
  Receipt,
  SealCheck,
  User,
} from "@phosphor-icons/react";
import { motion } from "framer-motion";
import { Link, useParams } from "react-router-dom";
import { Navbar } from "../../components/layout/Navbar";
import { Footer } from "../../components/sections/Footer";
import { DELIVERY_FEE, type Order, useOrder } from "../../hooks/useOrders";
import { formatCurrency } from "../../utils/formatCurrency";

// Fluxo real do backend (3 status + cancelado).
const STEPS: { key: string; label: string; icon: Icon }[] = [
  { key: "Pedido realizado", label: "Recebido", icon: Receipt },
  { key: "Em preparação", label: "Em preparo", icon: CookingPot },
  { key: "Pedido finalizado", label: "Finalizado", icon: SealCheck },
];
const CANCELLED = "Cancelado";

function statusBadge(status: string) {
  if (status === "Pedido finalizado")
    return "bg-green-100 text-green-700";
  if (status === CANCELLED) return "bg-accent/10 text-accent";
  return "bg-amber-100 text-amber-700";
}

function Timeline({ status }: { status: string }) {
  const current = STEPS.findIndex((s) => s.key === status);
  const done = status === "Pedido finalizado";
  const progress = current <= 0 ? 0 : current / (STEPS.length - 1);

  return (
    <div className="relative mt-md flex items-start justify-between">
      <div className="absolute inset-x-5 top-5 h-1 rounded-full bg-ink/10" />
      <motion.div
        className="absolute left-5 top-5 h-1 origin-left rounded-full bg-accent"
        style={{ right: "calc(1.25rem)" }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: progress }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      />
      {STEPS.map((step, i) => {
        const reached = i <= current;
        const isCurrent = i === current && !done;
        return (
          <div
            key={step.key}
            className="relative z-10 flex w-1/3 flex-col items-center gap-2xs text-center"
          >
            <span className="relative flex h-10 w-10 items-center justify-center">
              {isCurrent && (
                <span className="absolute inline-flex h-10 w-10 animate-ping rounded-full bg-accent/40" />
              )}
              <span
                className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                  reached
                    ? "border-accent bg-accent text-cream"
                    : "border-ink/20 bg-cream text-ink/30"
                }`}
              >
                <step.icon size={20} weight={reached ? "fill" : "regular"} />
              </span>
            </span>
            <span
              className={`font-body text-[13px] ${reached ? "font-medium text-ink" : "text-ink/40"}`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function InfoRow({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-sm font-body text-[14px] text-ink/80">
      <span className="mt-3xs text-accent">{icon}</span>
      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}

function Details({ order }: { order: Order }) {
  const subtotal = order.products.reduce(
    (acc, p) => acc + p.price * p.quantity,
    0,
  );
  const c = order.customer;

  return (
    <div className="grid gap-md md:grid-cols-2">
      {/* Itens + resumo */}
      <div className="rounded-2xl bg-white p-xl">
        <h2 className="mb-md font-display text-[20px] font-bold text-ink">
          Itens do pedido
        </h2>
        <ul className="flex flex-col gap-sm">
          {order.products.map((p) => (
            <li key={p.id} className="flex items-center gap-sm">
              <img
                src={p.url}
                alt={p.name}
                className="h-14 w-14 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-body text-[15px] font-medium text-ink">
                  {p.name}
                </p>
                <p className="font-body text-[13px] text-ink/50">
                  Qtd: {p.quantity}
                </p>
              </div>
              <span className="shrink-0 font-display font-semibold text-ink">
                {formatCurrency(p.price * p.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="my-md h-px bg-ink/10" />
        <dl className="flex flex-col gap-xs font-body text-[14px] text-ink">
          <div className="flex justify-between">
            <dt className="text-ink/60">Subtotal</dt>
            <dd>{formatCurrency(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink/60">Frete</dt>
            <dd>{formatCurrency(DELIVERY_FEE)}</dd>
          </div>
          <div className="flex justify-between font-display text-[18px] font-semibold">
            <dt>Total</dt>
            <dd>{formatCurrency(subtotal + DELIVERY_FEE)}</dd>
          </div>
        </dl>
      </div>

      {/* Cliente + pagamento */}
      <div className="flex flex-col gap-md">
        <div className="rounded-2xl bg-white p-xl">
          <h2 className="mb-md font-display text-[20px] font-bold text-ink">
            Cliente
          </h2>
          <div className="flex flex-col gap-sm">
            <InfoRow icon={<User size={18} />}>{order.user.name}</InfoRow>
            {c?.phone && <InfoRow icon={<Phone size={18} />}>{c.phone}</InfoRow>}
            {c?.email && (
              <InfoRow icon={<EnvelopeSimple size={18} />}>{c.email}</InfoRow>
            )}
            {c?.address && (
              <InfoRow icon={<MapPin size={18} />}>{c.address}</InfoRow>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-xl">
          <h2 className="mb-md font-display text-[20px] font-bold text-ink">
            Pagamento
          </h2>
          <InfoRow icon={<CreditCard size={18} />}>
            {c?.paymentMethod ?? "—"}
            {c?.changeFor != null &&
              ` · troco para ${formatCurrency(c.changeFor)}`}
          </InfoRow>
        </div>
      </div>
    </div>
  );
}

export default function OrderTracking() {
  const { id = "" } = useParams();
  const order = useOrder(id);

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="mx-auto flex max-w-container flex-col gap-md px-6 py-2xl">
        <Link
          to="/produtos"
          className="flex w-fit items-center gap-2xs font-body text-accent"
        >
          <ArrowLeft size={18} weight="bold" /> Voltar ao cardápio
        </Link>

        {order.isLoading && <p className="text-ink/50">Carregando pedido…</p>}
        {order.isError && (
          <p className="text-accent">Pedido não encontrado.</p>
        )}

        {order.data && (
          <>
            {/* Header + timeline */}
            <div className="rounded-2xl bg-white p-xl">
              <div className="flex flex-wrap items-center justify-between gap-sm">
                <div>
                  <h1 className="font-display text-[24px] font-black text-ink">
                    Pedido #{order.data._id.slice(-6)}
                  </h1>
                  <p className="font-body text-[14px] text-ink/50">
                    Feito em{" "}
                    {new Date(order.data.createdAt).toLocaleString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <span
                  className={`rounded-full px-sm py-3xs font-body text-[13px] font-semibold ${statusBadge(order.data.status)}`}
                >
                  {order.data.status}
                </span>
              </div>

              {order.data.status === CANCELLED ? (
                <p className="mt-md rounded-xl bg-accent/10 px-4 py-3 text-center font-body text-accent">
                  Este pedido foi cancelado.
                </p>
              ) : (
                <Timeline status={order.data.status} />
              )}
            </div>

            <Details order={order.data} />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

import { List } from "@phosphor-icons/react";
import { useState } from "react";
import { FiLogOut, FiShoppingCart } from "react-icons/fi";
import { Link } from "react-router-dom";
import logoGriddle from "../../assets/logo-griddle.svg";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";

const links = [
  { label: "Página Inicial", href: "#hero" },
  { label: "Sobre nós", href: "#sobre" },
  { label: "Menu", href: "#menu" },
  { label: "Contato", href: "#contato" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, signOut } = useAuth();
  const { totalItems } = useCart();

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-6 pt-6">
      <div className="pointer-events-auto relative mx-auto flex max-w-container items-center justify-between gap-md rounded-xl bg-accent/95 px-6 py-5 backdrop-blur-sm">
        <nav className="hidden items-center gap-md lg:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="font-display text-[20px] font-medium text-cream/90 transition-colors hover:text-cream"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <a
          href="#hero"
          className="shrink-0 lg:absolute lg:left-1/2 lg:-translate-x-1/2"
        >
          <img src={logoGriddle} alt="Griddle Snack" className="h-8 w-auto" />
        </a>

        <div className="hidden items-center gap-md lg:flex">
          {!isAdmin && <CartLink count={totalItems} />}

          {user ? (
            <div className="flex items-center gap-sm">
              {isAdmin && (
                <Link
                  to="/admin/pedidos"
                  className="rounded-xl border border-cream/50 px-5 py-2 font-display text-[16px] font-medium text-cream transition-colors hover:bg-cream/10"
                >
                  Painel
                </Link>
              )}
              <button
                type="button"
                onClick={signOut}
                className="flex items-center gap-2xs font-display text-[18px] font-medium text-cream/80 transition-colors hover:text-cream"
              >
                <FiLogOut size={18} />
                Sair
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="font-display text-[20px] font-medium text-cream/90 transition-colors hover:text-cream"
            >
              Entrar
            </Link>
          )}

          {!isAdmin && (
            <a
              href="#menu"
              className="rounded-xl bg-ink px-[30px] py-3 font-display text-[20px] font-medium text-cream transition-colors hover:bg-ink/90"
            >
              Pedir agora
            </a>
          )}
        </div>

        <div className="flex items-center gap-2xs lg:hidden">
          {!isAdmin && <CartLink count={totalItems} />}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Abrir menu"
            aria-expanded={open}
            className="rounded-xl border border-cream p-3"
          >
            <List size={18} className="text-cream" />
          </button>
        </div>
      </div>

      {open && (
        <nav className="pointer-events-auto mx-auto flex max-w-container flex-col gap-2xs rounded-xl bg-accent/95 p-4 backdrop-blur-sm lg:hidden">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="font-display text-[18px] font-medium text-cream/90 hover:text-cream"
            >
              {l.label}
            </a>
          ))}
          {user ? (
            <>
              {isAdmin && (
                <Link
                  to="/admin/pedidos"
                  onClick={() => setOpen(false)}
                  className="font-display text-[18px] font-medium text-cream/90 hover:text-cream"
                >
                  Painel
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  signOut();
                  setOpen(false);
                }}
                className="flex items-center gap-2xs text-left font-display text-[18px] font-medium text-cream/90 hover:text-cream"
              >
                <FiLogOut size={18} />
                Sair
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="font-display text-[18px] font-medium text-cream/90 hover:text-cream"
            >
              Entrar
            </Link>
          )}
          {!isAdmin && (
            // biome-ignore lint/a11y/useValidAnchor: in-page hash navigation that also closes the mobile menu
            <a
              href="#menu"
              onClick={() => setOpen(false)}
              className="rounded-xl bg-ink px-6 py-2 text-center font-display text-[18px] font-medium text-cream"
            >
              Pedir agora
            </a>
          )}
        </nav>
      )}
    </header>
  );
}

function CartLink({ count }: { count: number }) {
  return (
    <Link
      to="/carrinho"
      aria-label={`Carrinho com ${count} itens`}
      className="relative flex h-11 w-11 items-center justify-center rounded-xl text-cream transition-colors hover:bg-cream/10"
    >
      <FiShoppingCart size={22} />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 font-body text-[12px] font-semibold text-cream">
          {count}
        </span>
      )}
    </Link>
  );
}

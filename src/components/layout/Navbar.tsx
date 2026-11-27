import { CaretDown, User } from "@phosphor-icons/react";
import { FiLogOut, FiShoppingCart } from "react-icons/fi";
import { Link } from "react-router-dom";
import logoGriddle from "../../assets/logo-griddle.svg";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../ui/popover";

// Topo simples para páginas internas (cart, produtos) — sem navegação por âncora.
export function Navbar() {
  const { user, isAdmin, signOut } = useAuth();
  const { totalItems } = useCart();

  return (
    <header className="sticky top-0 z-50 bg-accent">
      <div className="mx-auto flex max-w-container items-center justify-between gap-md px-6 py-4">
        <Link to="/" className="shrink-0">
          <img src={logoGriddle} alt="Griddle Snack" className="h-8 w-auto" />
        </Link>

        <nav className="flex items-center gap-md">
          <Link
            to="/"
            className="hidden font-display text-[18px] font-medium text-cream/90 hover:text-cream sm:block"
          >
            Página inicial
          </Link>
          <Link
            to="/produtos"
            className="font-display text-[18px] font-medium text-cream/90 hover:text-cream"
          >
            Cardápio
          </Link>
          <Link
            to="/carrinho"
            aria-label={`Carrinho com ${totalItems} itens`}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl text-cream hover:bg-cream/10"
          >
            <FiShoppingCart size={22} />
            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 font-body text-[12px] font-semibold text-cream">
                {totalItems}
              </span>
            )}
          </Link>
          {user ? (
            <Popover>
              <PopoverTrigger className="flex items-center gap-2xs rounded-xl px-2 py-1 font-display text-[18px] font-medium text-cream outline-none hover:bg-cream/10 focus-visible:ring-2 focus-visible:ring-cream">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cream/20">
                  <User size={18} weight="fill" />
                </span>
                {user.name.split(" ")[0]}
                <CaretDown size={14} />
              </PopoverTrigger>
              <PopoverContent align="end" className="w-52 p-1">
                <Link
                  to="/"
                  className="flex h-10 w-full items-center rounded-md px-3 font-body text-sm text-foreground hover:bg-secondary"
                >
                  Página inicial
                </Link>
                <Link
                  to={isAdmin ? "/admin/pedidos" : "/meus-pedidos"}
                  className="flex h-10 w-full items-center rounded-md px-3 font-body text-sm text-foreground hover:bg-secondary"
                >
                  {isAdmin ? "Painel" : "Meus pedidos"}
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="flex h-10 w-full items-center gap-2 rounded-md px-3 font-body text-sm text-foreground hover:bg-secondary"
                >
                  <FiLogOut size={16} /> Sair
                </button>
              </PopoverContent>
            </Popover>
          ) : (
            <Link
              to="/login"
              className="font-display text-[18px] font-medium text-cream/90 hover:text-cream"
            >
              Entrar
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

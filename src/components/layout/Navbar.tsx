import { FiShoppingCart } from "react-icons/fi";
import { Link } from "react-router-dom";
import logoGriddle from "../../assets/logo-griddle.svg";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";

// Topo simples para páginas internas (cart, produtos) — sem navegação por âncora.
export function Navbar() {
  const { user, isAdmin, signOut } = useAuth();
  const { totalItems } = useCart();
  const firstName = user?.name.split(" ")[0];

  return (
    <header className="sticky top-0 z-50 bg-accent">
      <div className="mx-auto flex max-w-container items-center justify-between gap-md px-6 py-4">
        <Link to="/" className="shrink-0">
          <img src={logoGriddle} alt="Griddle Snack" className="h-8 w-auto" />
        </Link>

        <nav className="flex items-center gap-md">
          <Link
            to="/produtos"
            className="font-display text-[18px] font-medium text-cream/90 hover:text-cream"
          >
            Cardápio
          </Link>
          {isAdmin && (
            <Link
              to="/admin/pedidos"
              className="font-display text-[18px] font-medium text-cream/90 hover:text-cream"
            >
              Painel
            </Link>
          )}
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
            <button
              type="button"
              onClick={signOut}
              className="font-display text-[18px] font-medium text-cream/90 hover:text-cream"
            >
              Sair ({firstName})
            </button>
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

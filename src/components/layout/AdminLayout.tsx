import {
  Bell,
  CaretDown,
  Clock,
  FileText,
  ForkKnife,
  Gear,
  type Icon,
  Receipt,
  Tag,
} from "@phosphor-icons/react";
import { type ReactElement, useState } from "react";
import { FiExternalLink, FiLogOut } from "react-icons/fi";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import logoGriddle from "../../assets/logo-griddle.svg";
import { useAuth } from "../../contexts/AuthContext";
import { usePages } from "../../hooks/usePages";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "../ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";

const navItems: { to: string; label: string; icon: Icon }[] = [
  { to: "/admin/pedidos", label: "Pedidos", icon: Receipt },
  { to: "/admin/produtos", label: "Produtos", icon: ForkKnife },
  { to: "/admin/categorias", label: "Categorias", icon: Tag },
  { to: "/admin/configuracoes", label: "Configurações", icon: Gear },
];

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function SidebarItemTooltip({
  label,
  collapsed,
  children,
}: {
  label: string;
  collapsed: boolean;
  children: ReactElement;
}) {
  if (!collapsed) return children;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

export function AdminLayout() {
  return (
    <SidebarProvider>
      <TooltipProvider delayDuration={200}>
        <AdminLayoutContent />
      </TooltipProvider>
    </SidebarProvider>
  );
}

function AdminLayoutContent() {
  const { user, signOut } = useAuth();
  const { open, toggleSidebar } = useSidebar();
  const { pathname } = useLocation();
  const pages = usePages();
  const onPages = pathname.startsWith("/admin/paginas");
  const [pagesOpen, setPagesOpen] = useState(onPages);
  const current = onPages
    ? "Páginas legais"
    : ([...navItems]
        .sort((a, b) => b.to.length - a.to.length)
        .find((i) => pathname.startsWith(i.to))?.label ?? "Painel");
  const today = new Date().toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const now = new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="admin-shell flex h-screen overflow-hidden bg-background text-foreground">
      <Sidebar>
        <SidebarHeader>
          {open ? (
            <>
              <Link
                to="/"
                aria-label="Griddle Snack, ir para o site"
                className="flex h-9 min-w-0 flex-1 items-center overflow-hidden px-2"
              >
                <img
                  src={logoGriddle}
                  alt="Griddle Snack"
                  className="h-6 w-auto max-w-[150px] brightness-0"
                />
              </Link>
              <SidebarTrigger />
            </>
          ) : (
            <SidebarTrigger className="mx-auto" />
          )}
        </SidebarHeader>
        <SidebarContent>
          <nav aria-label="Navegação do administrador">
            <SidebarGroup>
              {navItems.map((item) => (
                <SidebarItemTooltip
                  key={item.to}
                  label={item.label}
                  collapsed={!open}
                >
                  <NavLink
                    to={item.to}
                    aria-label={item.label}
                    className={({ isActive }) =>
                      `flex h-9 w-full items-center overflow-hidden rounded-md font-body text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${open ? "gap-3 px-3" : "justify-center px-0"} ${
                        isActive
                          ? "bg-sidebar-accent font-medium text-sidebar-foreground"
                          : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                      }`
                    }
                  >
                    <item.icon size={18} className="shrink-0" />
                    {open && item.label}
                  </NavLink>
                </SidebarItemTooltip>
              ))}

              <Collapsible open={open && pagesOpen} onOpenChange={setPagesOpen}>
                <SidebarItemTooltip label="Páginas legais" collapsed={!open}>
                  <CollapsibleTrigger
                    aria-label="Páginas legais"
                    onClick={
                      !open
                        ? () => {
                            toggleSidebar();
                            setPagesOpen(true);
                          }
                        : undefined
                    }
                    className={`flex h-9 w-full items-center overflow-hidden rounded-md font-body text-sm transition-colors hover:bg-sidebar-accent ${open ? "gap-3 px-3" : "justify-center px-0"} ${onPages ? "bg-sidebar-accent font-medium" : "text-muted-foreground"}`}
                  >
                    <FileText size={18} className="shrink-0" />
                    {open && (
                      <>
                        <span>Páginas legais</span>
                        <CaretDown
                          size={14}
                          className={`ml-auto transition-transform ${pagesOpen ? "rotate-180" : ""}`}
                        />
                      </>
                    )}
                  </CollapsibleTrigger>
                </SidebarItemTooltip>
                <CollapsibleContent>
                  <div className="mt-1 flex flex-col gap-1 pl-7">
                    {(pages.data ?? []).map((pg) => (
                      <NavLink
                        key={pg.slug}
                        to={`/admin/paginas/${pg.slug}`}
                        className={({ isActive }) =>
                          `rounded-md px-3 py-2 font-body text-xs transition-colors ${
                            isActive
                              ? "bg-sidebar-accent text-sidebar-foreground"
                              : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                          }`
                        }
                      >
                        {pg.title}
                      </NavLink>
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </SidebarGroup>
          </nav>
        </SidebarContent>
        <SidebarFooter>
          <SidebarItemTooltip label="Ver site" collapsed={!open}>
            <Link
              to="/"
              aria-label="Ver site"
              className={`flex h-9 w-full items-center rounded-md font-body text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground ${open ? "gap-3 px-3" : "justify-center px-0"}`}
            >
              <FiExternalLink size={18} className="shrink-0" />{" "}
              {open && "Ver site"}
            </Link>
          </SidebarItemTooltip>
          <SidebarItemTooltip label="Sair" collapsed={!open}>
            <button
              type="button"
              onClick={signOut}
              aria-label="Sair"
              className={`flex h-9 w-full items-center rounded-md font-body text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground ${open ? "gap-3 px-3" : "justify-center px-0"}`}
            >
              <FiLogOut size={18} className="shrink-0" /> {open && "Sair"}
            </button>
          </SidebarItemTooltip>
        </SidebarFooter>
      </Sidebar>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-20 shrink-0 items-center justify-between border-b border-neutral-200 bg-white px-4 md:px-xl">
          <p className="font-body text-[14px]">
            <span className="text-ink/40">Admin</span>
            <span className="text-ink/30"> / </span>
            <span className="font-medium text-ink">{current}</span>
          </p>
          <div className="flex items-center gap-md">
            <span className="hidden items-center gap-2xs font-body text-[13px] text-ink/50 lg:flex">
              <Clock size={16} /> {today} · {now}
            </span>
            <button
              type="button"
              aria-label="Notificações"
              className="text-ink/50 transition-colors hover:text-ink"
            >
              <Bell size={20} />
            </button>
            <Popover>
              <PopoverTrigger className="flex items-center gap-2xs rounded-md border-l border-neutral-200 pl-md pr-1 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink font-display text-[13px] font-semibold text-cream">
                  {user ? initials(user.name) : "?"}
                </span>
                <div className="hidden leading-tight sm:block">
                  <p className="font-body text-left text-[13px] font-medium text-ink">
                    {user?.name ?? "Convidado"}
                  </p>
                  <p className="font-body text-left text-[11px] text-ink/40">
                    {user?.admin ? "Administrador" : "Usuário"}
                  </p>
                </div>
                <CaretDown size={14} className="text-ink/40" />
              </PopoverTrigger>
              <PopoverContent align="end" className="w-48 p-1">
                <Link
                  to="/admin/configuracoes"
                  className="flex h-9 w-full items-center gap-3 rounded-md px-3 font-body text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                >
                  <Gear size={16} className="shrink-0" /> Configurações
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="flex h-9 w-full items-center gap-3 rounded-md px-3 font-body text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                >
                  <FiLogOut size={16} className="shrink-0" /> Sair
                </button>
              </PopoverContent>
            </Popover>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-background p-6 md:p-xl">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

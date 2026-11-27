import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  ArrowsDownUp,
  CaretDown,
  CaretLeft,
  CaretRight,
  CaretUp,
  CheckCircle,
  Circle,
  CircleNotch,
  Clock,
  DotsThree,
  Eye,
  Funnel,
  type Icon,
  MagnifyingGlass,
  MapPin,
  Package,
  Plus,
  SquaresFour,
  Table as TableIcon,
  User,
  X,
  XCircle,
} from "@phosphor-icons/react";
import {
  type CellContext,
  type ColumnDef,
  type ColumnFiltersState,
  type HeaderContext,
  type RowSelectionState,
  type SortingState,
  type Column as TColumn,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  type ChangeEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  type DateRange,
  DateRangeFilter,
  todayRange,
} from "../../../components/ui/DateRangeFilter";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import {
  type Order,
  useOrders,
  useUpdateOrderStatus,
} from "../../../hooks/useOrders";
import { formatCurrency } from "../../../utils/formatCurrency";
import { CreateOrderModal } from "./CreateOrderModal";

type StatusStyle = {
  key: string; // valor real no backend
  label: string; // rótulo exibido
  icon: Icon;
  dot: string;
  badge: string;
};

// key = status real do backend (não mudar); label = o que aparece na tela.
const STATUSES: StatusStyle[] = [
  {
    key: "Pedido realizado",
    label: "Pendente",
    icon: Circle,
    dot: "text-neutral-500",
    badge: "bg-neutral-100 text-neutral-600",
  },
  {
    key: "Em preparação",
    label: "Em preparação",
    icon: CircleNotch,
    dot: "text-amber-600",
    badge: "bg-amber-50 text-amber-700",
  },
  {
    key: "Pedido finalizado",
    label: "Pedido finalizado",
    icon: Package,
    dot: "text-blue-600",
    badge: "bg-blue-50 text-blue-700",
  },
  {
    key: "Entregue",
    label: "Entregue",
    icon: CheckCircle,
    dot: "text-green-700",
    badge: "bg-green-50 text-green-700",
  },
];
const CANCELLED = "Cancelado";

const styleOf = (status: string): StatusStyle => {
  const found = STATUSES.find((s) => s.key === status);
  if (found) return found;
  if (status === CANCELLED)
    return {
      key: CANCELLED,
      label: "Cancelado",
      icon: XCircle,
      dot: "text-red-700",
      badge: "bg-red-50 text-red-700",
    };
  return {
    key: status,
    label: status,
    icon: Circle,
    dot: "text-neutral-500",
    badge: "bg-neutral-100 text-neutral-600",
  };
};

type HCtx = HeaderContext<Order, unknown>;
type CCtx = CellContext<Order, unknown>;

function orderTotal(products: { price: number; quantity: number }[]) {
  return products.reduce((acc, p) => acc + p.price * p.quantity, 0);
}
function timeOf(iso: string) {
  return new Date(iso).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminOrders() {
  const orders = useOrders();
  const updateStatus = useUpdateOrderStatus();
  const [search, setSearch] = useState("");
  const [range, setRange] = useState<DateRange | null>(todayRange);
  const [view, setView] = useState<"board" | "tabela">("board");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const move = (id: string, to: string) =>
    updateStatus.mutate({ id, status: to });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const list = useMemo(() => {
    const all = orders.data ?? [];
    const q = search.trim().toLowerCase();
    const fromTime = range
      ? new Date(`${range.from}T00:00:00`).getTime()
      : Number.NEGATIVE_INFINITY;
    const toTime = range
      ? new Date(`${range.to}T23:59:59.999`).getTime()
      : Number.POSITIVE_INFINITY;
    return all.filter((o) => {
      const createdAt = new Date(o.createdAt).getTime();
      if (createdAt < fromTime || createdAt > toTime) return false;
      if (!q) return true;
      return (
        o.user.name.toLowerCase().includes(q) || o._id.toLowerCase().includes(q)
      );
    });
  }, [orders.data, search, range]);

  const inFlow = list.filter((o) => o.status !== CANCELLED);
  const cancelled = list.filter((o) => o.status === CANCELLED);
  const activeOrder = activeId
    ? list.find((o) => o._id === activeId)
    : undefined;
  const selected = selectedId
    ? (orders.data ?? []).find((o) => o._id === selectedId)
    : undefined;

  function onDragStart(e: DragStartEvent) {
    setActiveId(e.active.id as string);
  }
  function onDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const from = active.data.current?.status as string | undefined;
    const to = over.id as string;
    if (from && from !== to) {
      updateStatus.mutate({ id: active.id as string, status: to });
    }
  }

  return (
    <div className="flex flex-col gap-md">
      {/* Título + ação */}
      <div className="flex flex-wrap items-start justify-between gap-md">
        <div className="flex flex-col gap-3xs">
          <h1 className="font-body text-[28px] font-semibold text-foreground">
            Pedidos
          </h1>
          <p className="font-body text-[14px] text-ink/50">
            Acompanhe cada pedido, da chapa à entrega.
          </p>
        </div>
        <Button type="button" onClick={() => setCreateOpen(true)}>
          <Plus size={18} weight="bold" /> Criar pedido
        </Button>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-sm">
        <div className="relative w-[300px] max-w-full">
          <MagnifyingGlass
            size={18}
            className="absolute right-3 top-2.5 text-muted-foreground"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar pedidos..."
            aria-label="Pesquisar pedidos"
            className="pr-10"
          />
        </div>

        <div className="flex h-10 w-[300px] max-w-full items-center rounded-md border border-input bg-background p-1">
          <ToggleItem
            active={view === "board"}
            onClick={() => setView("board")}
            icon={<SquaresFour size={18} />}
            label="Board"
          />
          <ToggleItem
            active={view === "tabela"}
            onClick={() => setView("tabela")}
            icon={<TableIcon size={18} />}
            label="Tabela"
          />
        </div>

        <div className="ml-auto">
          <DateRangeFilter value={range} onChange={setRange} />
        </div>
      </div>

      {orders.isLoading && <p className="text-ink/50">Carregando pedidos…</p>}
      {orders.isError && (
        <p className="text-accent">Não foi possível carregar os pedidos.</p>
      )}

      {orders.isSuccess && (
        <>
          {view === "board" ? (
            <DndContext
              sensors={sensors}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
            >
              <div className="flex gap-md pb-2">
                {STATUSES.map((status, i) => (
                  <Column
                    key={status.key}
                    status={status}
                    orders={inFlow.filter((o) => o.status === status.key)}
                    disabled={updateStatus.isPending}
                    onMove={move}
                    onOpen={setSelectedId}
                    showAdd={i === 0}
                    onCreate={() => setCreateOpen(true)}
                  />
                ))}
              </div>
              <DragOverlay>
                {activeOrder && <CardBody order={activeOrder} dragging />}
              </DragOverlay>
            </DndContext>
          ) : (
            <OrdersTable
              orders={list}
              disabled={updateStatus.isPending}
              onMove={move}
              onOpen={setSelectedId}
            />
          )}

          {/* Rodapé */}
          {view === "board" && cancelled.length > 0 && (
            <p className="font-body text-[13px] text-ink/40">
              {cancelled.length}{" "}
              {cancelled.length === 1
                ? "pedido cancelado"
                : "pedidos cancelados"}{" "}
              fora do fluxo. Consulte a visão Tabela.
            </p>
          )}
        </>
      )}

      {selected && (
        <OrderDrawer
          order={selected}
          disabled={updateStatus.isPending}
          onMove={move}
          onClose={() => setSelectedId(null)}
        />
      )}
      {createOpen && <CreateOrderModal onClose={() => setCreateOpen(false)} />}
    </div>
  );
}

function ToggleItem({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-full flex-1 items-center justify-center gap-2 rounded-sm px-3 font-body text-sm font-medium transition-colors ${
        active ? "bg-white text-ink shadow-sm" : "text-ink/50 hover:text-ink"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function Popover({
  label,
  className,
  menuClassName,
  children,
}: {
  label: ReactNode;
  className?: string;
  menuClassName?: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <div className="relative">
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className={className}
      >
        {label}
      </button>
      {open && (
        <>
          <button
            type="button"
            aria-hidden
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div className={`absolute z-20 mt-2xs ${menuClassName}`}>
            {children(close)}
          </div>
        </>
      )}
    </div>
  );
}

function Column({
  status,
  orders,
  disabled,
  onMove,
  onOpen,
  showAdd,
  onCreate,
}: {
  status: StatusStyle;
  orders: Order[];
  disabled: boolean;
  onMove: (id: string, to: string) => void;
  onOpen: (id: string) => void;
  showAdd: boolean;
  onCreate: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status.key });
  const Icon = status.icon;
  return (
    <section
      ref={setNodeRef}
      className={`flex min-w-[288px] flex-1 shrink-0 flex-col gap-xs rounded-xl p-xs transition-colors ${
        isOver ? "bg-neutral-100 ring-2 ring-accent/30" : "bg-neutral-50"
      }`}
    >
      <header className="flex items-center gap-2xs px-3xs pt-3xs">
        <Icon size={22} className={`shrink-0 ${status.dot}`} />
        <h2 className="min-w-0 flex-1 truncate font-display text-[15px] font-semibold text-ink">
          {status.label}
        </h2>
        <span
          className={`rounded-pill px-2xs py-[1px] font-display text-[13px] font-semibold ${status.badge}`}
        >
          {orders.length}
        </span>
        {showAdd && (
          <button
            type="button"
            aria-label="Criar pedido"
            title="Criar pedido"
            onClick={onCreate}
            className="text-ink/30 transition-colors hover:text-ink/60"
          >
            <Plus size={18} />
          </button>
        )}
      </header>

      {orders.length === 0 && (
        <p className="px-3xs py-sm font-body text-[13px] text-ink/30">
          Nenhum pedido aqui.
        </p>
      )}

      {orders.map((order) => (
        <DraggableCard
          key={order._id}
          order={order}
          disabled={disabled}
          onMove={(to) => onMove(order._id, to)}
          onOpen={() => onOpen(order._id)}
        />
      ))}
    </section>
  );
}

function DraggableCard({
  order,
  disabled,
  onMove,
  onOpen,
}: {
  order: Order;
  disabled: boolean;
  onMove: (to: string) => void;
  onOpen: () => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: order._id,
    data: { status: order.status },
  });
  return (
    // dnd fornece role="button"/tabIndex via attributes; clique abre os detalhes.
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      className={`cursor-pointer touch-none ${isDragging ? "opacity-40" : ""}`}
    >
      <CardBody
        order={order}
        disabled={disabled}
        onMove={onMove}
        onOpen={onOpen}
      />
    </div>
  );
}

function CardBody({
  order,
  disabled,
  onMove,
  onOpen,
  dragging,
}: {
  order: Order;
  disabled?: boolean;
  onMove?: (to: string) => void;
  onOpen?: () => void;
  dragging?: boolean;
}) {
  return (
    <article
      className={`flex flex-col gap-xs rounded-xl border border-neutral-200 bg-white p-sm ${
        dragging ? "w-[264px] rotate-2 shadow-xl" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2xs">
        <div>
          <p className="font-body text-[14px] font-medium text-ink">
            {order.user.name}
          </p>
          <p className="font-body text-[12px] text-ink/40">
            #{order._id.slice(-6)}
          </p>
        </div>
        {onMove && (
          <Popover
            className="-mt-1 rounded-lg p-3xs text-ink/30 transition-colors hover:bg-neutral-100 hover:text-ink/60"
            menuClassName="right-0 w-[190px] rounded-xl border border-neutral-200 bg-white p-3xs shadow-lg"
            label={<DotsThree size={20} weight="bold" />}
          >
            {(close) => (
              <>
                {onOpen && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpen();
                        close();
                      }}
                      className="flex w-full items-center gap-2xs rounded-lg px-2xs py-3xs text-left font-body text-[13px] font-medium text-ink transition-colors hover:bg-neutral-50"
                    >
                      <Eye size={16} />
                      Ver detalhes
                    </button>
                    <div className="my-3xs border-t border-neutral-100" />
                  </>
                )}
                <p className="px-2xs pb-3xs pt-2xs font-body text-[11px] uppercase tracking-wide text-ink/40">
                  Mover para
                </p>
                {STATUSES.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    disabled={disabled || s.key === order.status}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMove(s.key);
                      close();
                    }}
                    className="flex w-full items-center gap-2xs rounded-lg px-2xs py-3xs text-left font-body text-[13px] text-ink/70 transition-colors enabled:hover:bg-neutral-50 disabled:text-ink/30"
                  >
                    <s.icon size={16} className={s.dot} />
                    {s.label}
                  </button>
                ))}
              </>
            )}
          </Popover>
        )}
      </div>

      <ul className="flex flex-col gap-3xs border-t border-neutral-100 pt-xs">
        {order.products.map((p) => (
          <li
            key={p.id}
            className="flex justify-between gap-2xs font-body text-[13px] text-ink"
          >
            <span>
              {p.quantity}× {p.name}
            </span>
            <span className="shrink-0 text-ink/50">
              {formatCurrency(p.price * p.quantity)}
            </span>
          </li>
        ))}
      </ul>

      {order.customer?.paymentMethod && (
        <span className="w-fit rounded-full bg-neutral-100 px-2xs py-3xs font-body text-[12px] font-medium text-ink/60">
          {order.customer.paymentMethod}
        </span>
      )}

      <div className="flex items-center justify-between border-t border-neutral-100 pt-xs">
        <span className="flex items-center gap-3xs font-body text-[12px] text-ink/40">
          <Clock size={14} /> {timeOf(order.createdAt)}
        </span>
        <span className="font-display text-[15px] font-semibold text-ink">
          {formatCurrency(orderTotal(order.products))}
        </span>
      </div>
    </article>
  );
}

// Badge de status que, ao clicar, abre um dropdown para trocar o status.
// Reutilizado no board (card), na tabela e no painel de detalhes.
function StatusMenu({
  order,
  disabled,
  onMove,
}: {
  order: Order;
  disabled: boolean;
  onMove: (id: string, to: string) => void;
}) {
  const s = styleOf(order.status);
  const Icon = s.icon;
  return (
    <Popover
      className={`inline-flex items-center gap-3xs rounded-pill px-2xs py-[4px] text-[12px] font-semibold transition-opacity ${s.badge} ${
        disabled ? "opacity-60" : "hover:opacity-80"
      }`}
      menuClassName="left-0 w-[190px] rounded-xl border border-neutral-200 bg-white p-3xs shadow-lg"
      label={
        <>
          <Icon size={14} className={s.dot} />
          {s.label}
          <CaretDown size={12} className="opacity-60" />
        </>
      }
    >
      {(close) => (
        <>
          <p className="px-2xs pb-3xs pt-2xs font-body text-[11px] uppercase tracking-wide text-ink/40">
            Mover para
          </p>
          {STATUSES.map((st) => (
            <button
              key={st.key}
              type="button"
              disabled={disabled || st.key === order.status}
              onClick={(e) => {
                e.stopPropagation();
                onMove(order._id, st.key);
                close();
              }}
              className="flex w-full items-center gap-2xs rounded-lg px-2xs py-3xs text-left font-body text-[13px] text-ink/70 transition-colors enabled:hover:bg-neutral-50 disabled:text-ink/30"
            >
              <st.icon size={16} className={st.dot} />
              {st.label}
            </button>
          ))}
        </>
      )}
    </Popover>
  );
}

function RowCheckbox({
  checked,
  indeterminate,
  onChange,
  label,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  label: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminate && !checked;
  }, [indeterminate, checked]);
  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={onChange}
      aria-label={label}
      className="h-4 w-4 cursor-pointer accent-accent"
    />
  );
}

function SortHeader({
  column,
  children,
}: {
  column: TColumn<Order, unknown>;
  children: ReactNode;
}) {
  const sorted = column.getIsSorted();
  return (
    <button
      type="button"
      onClick={() => column.toggleSorting(sorted === "asc")}
      className="flex items-center gap-3xs uppercase tracking-wide transition-colors hover:text-ink"
    >
      {children}
      {sorted === "asc" ? (
        <CaretUp size={14} className="text-accent" />
      ) : sorted === "desc" ? (
        <CaretDown size={14} className="text-accent" />
      ) : (
        <ArrowsDownUp size={14} className="text-ink/50" />
      )}
    </button>
  );
}

function FilterRadio({
  checked,
  onSelect,
  children,
}: {
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex w-full items-center gap-2xs rounded-lg px-2xs py-3xs text-left normal-case tracking-normal transition-colors hover:bg-neutral-50"
    >
      <span
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
          checked ? "border-accent" : "border-neutral-300"
        }`}
      >
        {checked && <span className="h-2 w-2 rounded-full bg-accent" />}
      </span>
      {children}
    </button>
  );
}

// Filtro de status estilo "funil" no cabeçalho: popover com badges + Limpar/Aplicar.
function StatusFilter({ column }: { column: TColumn<Order, unknown> }) {
  const applied = (column.getFilterValue() as string) ?? "";
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(applied);
  const close = () => setOpen(false);
  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Filtrar por status"
        onClick={() => {
          setDraft(applied);
          setOpen((o) => !o);
        }}
        className={`rounded-md p-3xs transition-colors ${
          applied
            ? "bg-accent/10 text-accent"
            : "text-ink/40 hover:bg-neutral-100 hover:text-ink"
        }`}
      >
        <Funnel size={16} weight={applied ? "fill" : "regular"} />
      </button>
      {open && (
        <>
          <button
            type="button"
            aria-hidden
            tabIndex={-1}
            onClick={close}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div className="absolute left-0 z-20 mt-2xs w-[220px] rounded-xl border border-neutral-200 bg-white p-xs shadow-lg">
            <p className="px-2xs pb-2xs font-body text-[12px] font-semibold uppercase tracking-wide text-ink/40">
              Filtrar por status
            </p>
            <div className="flex flex-col gap-3xs">
              <FilterRadio checked={draft === ""} onSelect={() => setDraft("")}>
                <span className="font-body text-[13px] text-ink/70">
                  Todos os status
                </span>
              </FilterRadio>
              {STATUSES.map((s) => (
                <FilterRadio
                  key={s.key}
                  checked={draft === s.key}
                  onSelect={() => setDraft(s.key)}
                >
                  <span
                    className={`inline-flex items-center gap-3xs rounded-pill px-2xs py-[2px] text-[12px] font-semibold ${s.badge}`}
                  >
                    <s.icon size={14} className={s.dot} />
                    {s.label}
                  </span>
                </FilterRadio>
              ))}
            </div>
            <div className="mt-xs flex justify-end gap-2xs border-t border-neutral-100 pt-2xs">
              <button
                type="button"
                onClick={() => {
                  setDraft("");
                  column.setFilterValue(undefined);
                  close();
                }}
                className="rounded-lg border border-neutral-200 px-sm py-3xs font-body text-[13px] normal-case tracking-normal text-ink/70 transition-colors hover:bg-neutral-50"
              >
                Limpar
              </button>
              <button
                type="button"
                onClick={() => {
                  column.setFilterValue(draft || undefined);
                  close();
                }}
                className="rounded-lg bg-ink px-sm py-3xs font-body text-[13px] font-medium normal-case tracking-normal text-cream transition-colors hover:bg-ink/90"
              >
                Aplicar
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function OrdersTable({
  orders,
  disabled,
  onMove,
  onOpen,
}: {
  orders: Order[];
  disabled: boolean;
  onMove: (id: string, to: string) => void;
  onOpen: (id: string) => void;
}) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "data", desc: true },
  ]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const columns = useMemo<ColumnDef<Order>[]>(
    () => [
      {
        id: "select",
        enableSorting: false,
        header: ({ table }: HCtx) => (
          <RowCheckbox
            label="Selecionar todos"
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onChange={table.getToggleAllPageRowsSelectedHandler()}
          />
        ),
        cell: ({ row }: CCtx) => (
          <RowCheckbox
            label="Selecionar pedido"
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
          />
        ),
      },
      {
        id: "pedido",
        header: "Pedido",
        enableSorting: false,
        cell: ({ row }: CCtx) => (
          <button
            type="button"
            onClick={() => onOpen(row.original._id)}
            className="font-medium text-ink underline-offset-2 hover:text-accent hover:underline"
          >
            #{row.original._id.slice(-6)}
          </button>
        ),
      },
      {
        id: "cliente",
        accessorFn: (o: Order) => o.user.name,
        header: ({ column }: HCtx) => (
          <SortHeader column={column}>Cliente</SortHeader>
        ),
      },
      {
        id: "itens",
        accessorFn: (o: Order) =>
          o.products.reduce((n, p) => n + p.quantity, 0),
        header: ({ column }: HCtx) => (
          <SortHeader column={column}>Itens</SortHeader>
        ),
        cell: ({ row }: CCtx) => (
          <span className="text-ink/60">
            {row.original.products.reduce((n, p) => n + p.quantity, 0)}
          </span>
        ),
      },
      {
        id: "total",
        accessorFn: (o: Order) => orderTotal(o.products),
        header: ({ column }: HCtx) => (
          <SortHeader column={column}>Total</SortHeader>
        ),
        cell: ({ row }: CCtx) => (
          <span className="font-semibold">
            {formatCurrency(orderTotal(row.original.products))}
          </span>
        ),
      },
      {
        id: "status",
        accessorFn: (o: Order) => o.status,
        filterFn: "equals",
        header: ({ column }: HCtx) => (
          <div className="flex items-center gap-2xs">
            <span>Status</span>
            <StatusFilter column={column} />
          </div>
        ),
        cell: ({ row }: CCtx) => (
          <StatusMenu
            order={row.original}
            disabled={disabled}
            onMove={onMove}
          />
        ),
      },
      {
        id: "data",
        accessorFn: (o: Order) => new Date(o.createdAt).getTime(),
        header: ({ column }: HCtx) => (
          <SortHeader column={column}>Data</SortHeader>
        ),
        cell: ({ row }: CCtx) => (
          <span className="text-ink/60">
            {new Date(row.original.createdAt).toLocaleString("pt-BR")}
          </span>
        ),
      },
    ],
    [disabled, onMove, onOpen],
  );

  const table = useReactTable({
    data: orders,
    columns,
    state: { sorting, columnFilters, rowSelection },
    getRowId: (o) => o._id,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 8 } },
  });

  const selectedIds = Object.keys(rowSelection);
  const pag = table.getState().pagination;

  return (
    <div className="flex flex-col gap-sm">
      {/* Ação em massa (filtros vivem nos cabeçalhos da tabela) */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2xs">
          <div className="ml-auto flex items-center gap-2xs rounded-lg bg-neutral-50 px-sm py-3xs">
            <span className="font-body text-[13px] text-ink/60">
              {selectedIds.length} selecionado(s)
            </span>
            <Select
              disabled={disabled}
              onValueChange={(to) => {
                for (const id of selectedIds) onMove(id, to);
                setRowSelection({});
              }}
            >
              <SelectTrigger
                aria-label="Mover pedidos para"
                className="h-9 w-[150px]"
              >
                <SelectValue placeholder="Mover para…" />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s.key} value={s.key}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-neutral-200 bg-white">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="py-md text-center text-ink/40"
                >
                  Nenhum pedido encontrado.
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Paginação */}
      <div className="flex items-center justify-between">
        <p className="font-body text-[12px] text-ink/40">
          {table.getFilteredRowModel().rows.length} pedido(s) · página{" "}
          {pag.pageIndex + 1} de {table.getPageCount() || 1}
        </p>
        <div className="flex gap-2xs">
          <button
            type="button"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="flex h-9 items-center gap-3xs rounded-lg border border-neutral-200 px-sm font-body text-[13px] text-ink/70 transition-colors enabled:hover:bg-neutral-50 disabled:opacity-40"
          >
            <CaretLeft size={14} /> Anterior
          </button>
          <button
            type="button"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="flex h-9 items-center gap-3xs rounded-lg border border-neutral-200 px-sm font-body text-[13px] text-ink/70 transition-colors enabled:hover:bg-neutral-50 disabled:opacity-40"
          >
            Próxima <CaretRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function OrderDrawer({
  order,
  disabled,
  onMove,
  onClose,
}: {
  order: Order;
  disabled: boolean;
  onMove: (id: string, to: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40">
      <button
        type="button"
        aria-label="Fechar detalhes"
        onClick={onClose}
        className="absolute inset-0 bg-ink/30"
      />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-neutral-200 px-md py-sm">
          <div>
            <p className="font-display text-[18px] font-semibold text-ink">
              Pedido #{order._id.slice(-6)}
            </p>
            <p className="font-body text-[12px] text-ink/40">
              {new Date(order.createdAt).toLocaleString("pt-BR")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg p-3xs text-ink/50 transition-colors hover:bg-neutral-100 hover:text-ink"
          >
            <X size={20} />
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-md overflow-y-auto p-md">
          {/* Status — um só controle: exibe e troca */}
          <section className="flex flex-col gap-2xs">
            <h3 className="font-body text-[12px] uppercase tracking-wide text-ink/40">
              Status
            </h3>
            <div>
              <StatusMenu order={order} disabled={disabled} onMove={onMove} />
            </div>
          </section>

          {/* Cliente */}
          <Section icon={<User size={16} />} title="Cliente">
            <p className="font-body text-[14px] text-ink">{order.user.name}</p>
            {order.customer?.email && (
              <p className="font-body text-[13px] text-ink/50">
                {order.customer.email}
              </p>
            )}
            {order.customer?.phone && (
              <p className="font-body text-[13px] text-ink/50">
                {order.customer.phone}
              </p>
            )}
          </Section>

          {/* Entrega */}
          <Section icon={<MapPin size={16} />} title="Entrega">
            {order.customer?.address ? (
              <>
                <p className="font-body text-[14px] text-ink">
                  {order.customer.address}
                </p>
                {order.customer.paymentMethod && (
                  <p className="font-body text-[13px] text-ink/50">
                    Pagamento: {order.customer.paymentMethod}
                    {order.customer.changeFor != null &&
                      ` · troco para ${formatCurrency(order.customer.changeFor)}`}
                  </p>
                )}
              </>
            ) : (
              <p className="font-body text-[14px] text-ink/40">
                Endereço e contato não cadastrados neste pedido.
              </p>
            )}
          </Section>

          {/* Itens */}
          <section className="flex flex-col gap-2xs">
            <h3 className="font-body text-[12px] uppercase tracking-wide text-ink/40">
              Itens
            </h3>
            <ul className="flex flex-col divide-y divide-neutral-100 rounded-xl border border-neutral-200">
              {order.products.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-2xs px-sm py-xs"
                >
                  <span className="font-body text-[14px] text-ink">
                    {p.quantity}× {p.name}
                  </span>
                  <span className="font-body text-[14px] text-ink/60">
                    {formatCurrency(p.price * p.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <footer className="flex items-center justify-between border-t border-neutral-200 px-md py-sm">
          <span className="font-body text-[14px] text-ink/50">Total</span>
          <span className="font-display text-[20px] font-semibold text-ink">
            {formatCurrency(orderTotal(order.products))}
          </span>
        </footer>
      </aside>
    </div>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2xs">
      <h3 className="flex items-center gap-3xs font-body text-[12px] uppercase tracking-wide text-ink/40">
        {icon}
        {title}
      </h3>
      {children}
    </section>
  );
}

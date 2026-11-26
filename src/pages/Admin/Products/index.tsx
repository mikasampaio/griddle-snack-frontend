import {
  ArrowsDownUp,
  CaretDown,
  CaretLeft,
  CaretRight,
  CaretUp,
  Funnel,
  MagnifyingGlass,
  Package,
  PencilSimple,
  Percent,
  Plus,
  Tag,
  Trash,
} from "@phosphor-icons/react";
import {
  type CellContext,
  type Column,
  type ColumnDef,
  type ColumnFiltersState,
  type HeaderContext,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { type ReactNode, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { useDeleteProduct } from "../../../hooks/useAdmin";
import { type Product, useProducts } from "../../../hooks/useCatalog";
import { formatCurrency } from "../../../utils/formatCurrency";

type HCtx = HeaderContext<Product, unknown>;
type CCtx = CellContext<Product, unknown>;

export default function AdminProducts() {
  const navigate = useNavigate();
  const products = useProducts();
  const data = products.data ?? [];

  const totals = useMemo(() => {
    const offers = data.filter((p) => p.offer).length;
    const categories = new Set(data.map((p) => p.category?.name)).size;
    return { total: data.length, offers, categories };
  }, [data]);

  return (
    <div className="flex flex-col gap-md">
      {/* Título + ação */}
      <div className="flex flex-wrap items-start justify-between gap-md">
        <div className="flex flex-col gap-3xs">
          <h1 className="font-body text-[28px] font-semibold text-foreground">
            Produtos
          </h1>
          <p className="font-body text-[14px] text-ink/50">
            Organize e gerencie seu catálogo.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => navigate("/admin/produtos/novo")}
          className="h-10"
        >
          <Plus size={18} weight="bold" /> Novo produto
        </Button>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
        <StatCard
          icon={<Package size={20} />}
          label="Total de produtos"
          value={totals.total}
        />
        <StatCard
          icon={<Percent size={20} />}
          label="Em oferta"
          value={totals.offers}
        />
        <StatCard
          icon={<Tag size={20} />}
          label="Categorias"
          value={totals.categories}
        />
      </div>

      {products.isLoading && <p className="text-ink/50">Carregando…</p>}
      {products.isError && (
        <p className="text-accent">Não foi possível carregar os produtos.</p>
      )}

      {products.isSuccess && (
        <ProductsTable
          products={data}
          onEdit={(product) => navigate(`/admin/produtos/${product.id}/editar`)}
        />
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-sm rounded-xl border border-neutral-200 bg-white p-md">
      <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-neutral-100 text-ink/60">
        {icon}
      </span>
      <div className="flex flex-col">
        <span className="font-body text-[13px] text-ink/50">{label}</span>
        <span className="font-body text-[24px] font-semibold text-foreground">
          {value}
        </span>
      </div>
    </div>
  );
}

function SortHeader({
  column,
  children,
}: {
  column: Column<Product, unknown>;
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

// Filtro "funil" de categoria no cabeçalho.
function CategoryFilter({
  column,
  options,
}: {
  column: Column<Product, unknown>;
  options: string[];
}) {
  const applied = (column.getFilterValue() as string) ?? "";
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(applied);
  const close = () => setOpen(false);
  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Filtrar por categoria"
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
          <div className="absolute left-0 z-20 mt-2xs max-h-[320px] w-[220px] overflow-y-auto rounded-xl border border-neutral-200 bg-white p-xs shadow-lg">
            <p className="px-2xs pb-2xs font-body text-[12px] font-semibold uppercase tracking-wide text-ink/40">
              Filtrar por categoria
            </p>
            <div className="flex flex-col gap-3xs">
              <FilterRadio checked={draft === ""} onSelect={() => setDraft("")}>
                <span className="font-body text-[13px] text-ink/70">
                  Todas as categorias
                </span>
              </FilterRadio>
              {options.map((name) => (
                <FilterRadio
                  key={name}
                  checked={draft === name}
                  onSelect={() => setDraft(name)}
                >
                  <span className="font-body text-[13px] text-ink/70">
                    {name}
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

function ProductsTable({
  products,
  onEdit,
}: {
  products: Product[];
  onEdit: (p: Product) => void;
}) {
  const deleteProduct = useDeleteProduct();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const categoryOptions = useMemo(
    () =>
      Array.from(new Set(products.map((p) => p.category?.name).filter(Boolean)))
        .sort()
        .map((n) => n as string),
    [products],
  );

  const columns = useMemo<ColumnDef<Product>[]>(
    () => [
      {
        id: "num",
        header: "#",
        enableSorting: false,
        cell: ({ row }: CCtx) => (
          <span className="text-ink/40">{row.index + 1}</span>
        ),
      },
      {
        id: "produto",
        accessorFn: (p: Product) => p.name,
        filterFn: "includesString",
        header: ({ column }: HCtx) => (
          <SortHeader column={column}>Produto</SortHeader>
        ),
        cell: ({ row }: CCtx) => (
          <div className="flex items-center gap-2xs">
            <img
              src={row.original.url}
              alt={row.original.name}
              className="h-10 w-10 shrink-0 rounded-lg bg-neutral-100 object-cover"
            />
            <span className="font-body font-medium text-ink">
              {row.original.name}
            </span>
          </div>
        ),
      },
      {
        id: "categoria",
        accessorFn: (p: Product) => p.category?.name ?? "",
        filterFn: "equals",
        header: ({ column }: HCtx) => (
          <div className="flex items-center gap-2xs">
            <SortHeader column={column}>Categoria</SortHeader>
            <CategoryFilter column={column} options={categoryOptions} />
          </div>
        ),
        cell: ({ row }: CCtx) => (
          <span className="text-ink/70">{row.original.category?.name}</span>
        ),
      },
      {
        id: "preco",
        accessorFn: (p: Product) => p.price,
        header: ({ column }: HCtx) => (
          <SortHeader column={column}>Preço</SortHeader>
        ),
        cell: ({ row }: CCtx) => (
          <span className="font-semibold text-ink">
            {formatCurrency(row.original.price)}
          </span>
        ),
      },
      {
        id: "oferta",
        accessorFn: (p: Product) => (p.offer ? "sim" : "nao"),
        header: "Oferta",
        cell: ({ row }: CCtx) =>
          row.original.offer ? (
            <span className="inline-flex items-center gap-3xs rounded-pill bg-green-50 px-2xs py-[2px] text-[12px] font-semibold text-green-700">
              Em oferta
            </span>
          ) : (
            <span className="text-ink/30">—</span>
          ),
      },
      {
        id: "acoes",
        header: "Ações",
        enableSorting: false,
        cell: ({ row }: CCtx) => (
          <div className="flex items-center gap-3xs">
            <button
              type="button"
              onClick={() => onEdit(row.original)}
              aria-label="Editar"
              title="Editar"
              className="rounded-lg p-3xs text-ink/50 transition-colors hover:bg-neutral-100 hover:text-ink"
            >
              <PencilSimple size={18} />
            </button>
            <ConfirmDialog
              title={`Excluir "${row.original.name}"?`}
              description="Essa ação não pode ser desfeita."
              onConfirm={() => deleteProduct.mutate(row.original.id)}
              trigger={
                <button
                  type="button"
                  aria-label="Excluir"
                  title="Excluir"
                  disabled={deleteProduct.isPending}
                  className="rounded-lg p-3xs text-ink/50 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                >
                  <Trash size={18} />
                </button>
              }
            />
          </div>
        ),
      },
    ],
    [categoryOptions, deleteProduct.mutate, deleteProduct.isPending, onEdit],
  );

  const table = useReactTable({
    data: products,
    columns,
    state: { sorting, columnFilters },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 8 } },
  });

  const search = (table.getColumn("produto")?.getFilterValue() as string) ?? "";
  const pag = table.getState().pagination;

  return (
    <div className="flex flex-col gap-sm">
      <div className="relative w-[300px] max-w-full">
        <MagnifyingGlass
          size={16}
          className="absolute right-3 top-3 text-muted-foreground"
        />
        <Input
          value={search}
          onChange={(e) =>
            table.getColumn("produto")?.setFilterValue(e.target.value)
          }
          placeholder="Buscar produto..."
          aria-label="Buscar produto"
          className="pr-10"
        />
      </div>

      <div className="overflow-hidden rounded-md border border-border bg-card">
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
                  className="text-center text-muted-foreground"
                >
                  <div className="flex min-h-[320px] flex-col items-center justify-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-md bg-secondary">
                      <MagnifyingGlass size={20} />
                    </span>
                    Nenhum produto encontrado.
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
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

      <div className="flex items-center justify-between">
        <p className="font-body text-[12px] text-ink/40">
          {table.getFilteredRowModel().rows.length} produto(s) · página{" "}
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

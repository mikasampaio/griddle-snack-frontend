import {
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Tag,
  Trash,
} from "@phosphor-icons/react";
import { type FormEvent, useMemo, useState } from "react";
import { AdminInput } from "../../../components/ui/LabeledInput";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { Modal } from "../../../components/ui/Modal";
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
import {
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from "../../../hooks/useAdmin";
import {
  type Category,
  useCategories,
  useProducts,
} from "../../../hooks/useCatalog";

export default function AdminCategories() {
  const categories = useCategories();
  const products = useProducts();
  const deleteCategory = useDeleteCategory();
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<Category>();

  const counts = useMemo(() => {
    const map = new Map<number, number>();
    for (const p of products.data ?? [])
      map.set(p.category.id, (map.get(p.category.id) ?? 0) + 1);
    return map;
  }, [products.data]);

  const data = categories.data ?? [];
  const list = data.filter((c) =>
    c.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const openCreate = () => {
    setEditCategory(undefined);
    setFormOpen(true);
  };
  const openEdit = (c: Category) => {
    setEditCategory(c);
    setFormOpen(true);
  };

  return (
    <div className="flex flex-col gap-md">
      <div className="flex flex-wrap items-start justify-between gap-md">
        <div className="flex flex-col gap-3xs">
          <h1 className="font-body text-[28px] font-semibold text-foreground">
            Categorias
          </h1>
          <p className="font-body text-[14px] text-ink/50">
            Organize o catálogo em categorias.
          </p>
        </div>
        <Button type="button" onClick={openCreate} className="h-10">
          <Plus size={18} weight="bold" /> Nova categoria
        </Button>
      </div>

      {categories.isLoading && <p className="text-ink/50">Carregando…</p>}
      {categories.isError && (
        <p className="text-accent">Não foi possível carregar as categorias.</p>
      )}

      {categories.isSuccess && (
        <div className="flex flex-col gap-sm">
          <div className="relative w-[300px] max-w-full">
            <MagnifyingGlass
              size={16}
              className="absolute right-3 top-3 text-muted-foreground"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar categoria..."
              aria-label="Buscar categoria"
              className="pr-10"
            />
          </div>

          <div className="overflow-hidden rounded-md border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Produtos</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center text-muted-foreground"
                    >
                      <div className="flex min-h-[320px] flex-col items-center justify-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-md bg-secondary">
                          <MagnifyingGlass size={20} />
                        </span>
                        Nenhuma categoria encontrada.
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  list.map((c, i) => {
                    const count = counts.get(c.id) ?? 0;
                    return (
                      <TableRow key={c.id}>
                        <TableCell className="text-ink/40">{i + 1}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2xs">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-100 text-ink/30">
                              {c.url ? (
                                <img
                                  src={c.url}
                                  alt={c.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Tag size={18} />
                              )}
                            </span>
                            <span className="font-body font-medium text-ink">
                              {c.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-ink/70">
                          {count} {count === 1 ? "produto" : "produtos"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3xs">
                            <button
                              type="button"
                              onClick={() => openEdit(c)}
                              aria-label="Editar"
                              title="Editar"
                              className="rounded-lg p-3xs text-ink/50 transition-colors hover:bg-neutral-100 hover:text-ink"
                            >
                              <PencilSimple size={18} />
                            </button>
                            <ConfirmDialog
                              title={`Excluir a categoria "${c.name}"?`}
                              description="Essa ação não pode ser desfeita."
                              onConfirm={() => deleteCategory.mutate(c.id)}
                              trigger={
                                <button
                                  type="button"
                                  aria-label="Excluir"
                                  disabled={count > 0 || deleteCategory.isPending}
                                  title={
                                    count > 0
                                      ? "Categoria com produtos vinculados"
                                      : "Excluir"
                                  }
                                  className="rounded-lg p-3xs text-ink/50 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                  <Trash size={18} />
                                </button>
                              }
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {formOpen && (
        <Modal
          title={editCategory ? "Editar categoria" : "Nova categoria"}
          onClose={() => setFormOpen(false)}
        >
          <CategoryForm
            category={editCategory}
            onSuccess={() => setFormOpen(false)}
            onCancel={() => setFormOpen(false)}
          />
        </Modal>
      )}
    </div>
  );
}

function CategoryForm({
  category,
  onSuccess,
  onCancel,
}: {
  category?: Category;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const isEdit = !!category;
  const create = useCreateCategory();
  const update = useUpdateCategory();
  const [name, setName] = useState(category?.name ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>();
  const mutation = isEdit ? update : create;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Informe o nome");
      return;
    }
    setError(undefined);
    if (isEdit && category) {
      update.mutate(
        { id: category.id, name: name.trim(), file },
        { onSuccess },
      );
      return;
    }
    if (!file) {
      setError("Selecione uma imagem");
      return;
    }
    create.mutate({ name: name.trim(), file }, { onSuccess });
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-md">
      <AdminInput
        label="Nome"
        placeholder="Ex.: Burgers"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <label htmlFor="category-file" className="flex flex-col gap-2">
        <span className="font-body text-sm font-medium text-foreground">
          Imagem {isEdit && "(opcional — mantém a atual)"}
        </span>
        <Input
          id="category-file"
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="h-auto min-h-10 cursor-pointer"
        />
      </label>

      {(error || mutation.isError) && (
        <p className="rounded-xl bg-accent/10 px-4 py-3 text-[14px] text-accent">
          {error ?? "Não foi possível salvar a categoria."}
        </p>
      )}

      <div className="mt-2 flex justify-end gap-2 border-t border-border pt-5">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Salvando…" : "Salvar"}
        </Button>
      </div>
    </form>
  );
}

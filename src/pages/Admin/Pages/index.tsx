import { type FormEvent, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { AdminInput as Input } from "../../../components/ui/LabeledInput";
import { RichText } from "../../../components/ui/RichText";
import { Button } from "../../../components/ui/button";
import { type Page, usePages, useUpdatePage } from "../../../hooks/usePages";

function PageEditor({ page }: { page: Page }) {
  const update = useUpdatePage();
  const [title, setTitle] = useState(page.title);
  const [content, setContent] = useState(page.content);

  const dirty = title !== page.title || content !== page.content;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    update.mutate({ slug: page.slug, title, content });
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-md">
      <Input
        label="Título"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <div className="flex flex-col gap-2xs">
        <span className="font-display text-[14px] font-medium text-ink">
          Conteúdo
        </span>
        <RichText value={content} onChange={setContent} />
      </div>

      <div className="flex items-center gap-md">
        <Button type="submit" disabled={!dirty || update.isPending}>
          {update.isPending ? "Salvando…" : "Salvar"}
        </Button>
        <span className="font-body text-[13px] text-ink/40">/{page.slug}</span>
        {update.isSuccess && !dirty && (
          <span className="font-body text-[13px] text-green-600">Salvo ✓</span>
        )}
        {update.isError && (
          <span className="font-body text-[13px] text-accent">
            Erro ao salvar
          </span>
        )}
      </div>
    </form>
  );
}

export default function AdminPages() {
  const pages = usePages();
  const { slug } = useParams();

  if (pages.isLoading) return <p className="text-ink/50">Carregando…</p>;
  if (pages.isError)
    return <p className="text-accent">Não foi possível carregar as páginas.</p>;

  const list = pages.data ?? [];
  if (!slug) {
    return list[0] ? (
      <Navigate to={`/admin/paginas/${list[0].slug}`} replace />
    ) : (
      <p className="text-ink/50">Nenhuma página cadastrada.</p>
    );
  }
  const page = list.find((p) => p.slug === slug);
  if (!page) return <Navigate to="/admin/paginas" replace />;

  return (
    <div className="flex flex-col gap-md">
      <div className="flex flex-col gap-3xs">
        <h1 className="font-body text-[28px] font-semibold text-foreground">
          {page.title}
        </h1>
        <p className="font-body text-[14px] text-ink/50">
          Edite o conteúdo da página legal.
        </p>
      </div>
      <PageEditor key={page.slug} page={page} />
    </div>
  );
}

import { Link, useParams } from "react-router-dom";
import { Navbar } from "../../components/layout/Navbar";
import { proseClass } from "../../components/ui/prose";
import { usePage } from "../../hooks/usePages";

export default function LegalPage() {
  const { slug } = useParams();
  const page = usePage(slug);

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="mx-auto max-w-[760px] px-6 py-2xl">
        {page.isLoading && <p className="text-ink/50">Carregando…</p>}

        {page.isError && (
          <div className="flex flex-col items-start gap-md">
            <h1 className="font-display text-heading-m font-black text-ink">
              Página não encontrada
            </h1>
            <Link
              to="/"
              className="rounded-xl bg-accent px-6 py-3 font-display text-[16px] font-semibold text-cream hover:bg-accent/90"
            >
              Voltar ao início
            </Link>
          </div>
        )}

        {page.isSuccess && (
          <article className="flex flex-col gap-md">
            <h1 className="font-display text-heading-m font-black text-ink">
              {page.data.title}
            </h1>
            <p className="font-body text-[13px] text-ink/50">
              Atualizado em{" "}
              {new Date(page.data.updatedAt).toLocaleDateString("pt-BR")}
            </p>
            <div
              className={`whitespace-pre-wrap font-body text-[16px] leading-[1.7] text-ink/90 ${proseClass}`}
              // biome-ignore lint/security/noDangerouslySetInnerHtml: conteúdo é escrito pelo admin (fonte confiável)
              dangerouslySetInnerHTML={{ __html: page.data.content }}
            />
          </article>
        )}
      </main>
    </div>
  );
}

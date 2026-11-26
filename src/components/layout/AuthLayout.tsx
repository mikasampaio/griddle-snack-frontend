import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import logoGriddle from "../../assets/logo-griddle.svg";

type Props = {
  title: string;
  children: ReactNode;
};

export function AuthLayout({ title, children }: Props) {
  return (
    <div className="flex min-h-screen bg-cream">
      {/* Painel da marca — a imagem do produto entra aqui depois */}
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-accent p-4xl lg:flex">
        <Link to="/">
          <img src={logoGriddle} alt="Griddle Snack" className="h-10 w-auto" />
        </Link>

        {/* TODO(imagem): dropar a foto do produto neste espaço */}
        <div className="flex flex-1 items-center" />

        <div>
          <h2 className="font-display text-heading-l font-black text-cream">
            Feito na chapa.
          </h2>
          <p className="mt-2xs max-w-[380px] font-body text-cream/80">
            Comida de rua com capricho de cozinha de verdade — feita na hora, só
            pra você.
          </p>
        </div>
      </aside>

      {/* Lado do formulário */}
      <main className="flex w-full items-center justify-center px-6 py-4xl lg:w-1/2">
        <div className="w-full max-w-[420px]">
          <Link
            to="/"
            className="mb-xl inline-block font-body text-[14px] text-ink/50 transition-colors hover:text-ink lg:hidden"
          >
            ← Voltar
          </Link>
          <h1 className="font-display text-heading-m font-black text-ink">
            {title}
          </h1>
          <div className="mt-xl">{children}</div>
        </div>
      </main>
    </div>
  );
}

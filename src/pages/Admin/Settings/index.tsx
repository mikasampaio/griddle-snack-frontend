import { Plus, Trash } from "@phosphor-icons/react";
import { type FormEvent, useState } from "react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaRegStar,
  FaStar,
} from "react-icons/fa";
import { ConfirmDialog } from "../../../components/ui/ConfirmDialog";
import { AdminInput as Input } from "../../../components/ui/LabeledInput";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/button";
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
import { Textarea } from "../../../components/ui/textarea";
import {
  type Settings,
  useSettings,
  useUpdateSettings,
} from "../../../hooks/useSettings";

const TABS = [
  { id: "contato", label: "Contato e endereço" },
  { id: "horarios", label: "Horários" },
  { id: "social", label: "Redes sociais" },
  { id: "avaliacoes", label: "Avaliações" },
] as const;
type TabId = (typeof TABS)[number]["id"];

// Horários em intervalos de 30min (00:00 … 23:30).
const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const h = String(Math.floor(i / 2)).padStart(2, "0");
  return `${h}:${i % 2 === 0 ? "00" : "30"}`;
});

const WEEKDAYS = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
];

const UFS = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
];

function Switch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? "bg-accent" : "bg-ink/20"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
          checked ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

function TimeSelect({
  value,
  disabled,
  onChange,
}: {
  value: string;
  disabled?: boolean;
  onChange: (v: string) => void;
}) {
  return (
    <Select value={value} disabled={disabled} onValueChange={onChange}>
      <SelectTrigger aria-label="Horário">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {TIME_OPTIONS.map((t) => (
          <SelectItem key={t} value={t}>
            {t}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Stars({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-3xs text-accent">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`${n} estrela${n > 1 ? "s" : ""}`}
          onClick={() => onChange(n)}
        >
          {n <= value ? <FaStar size={20} /> : <FaRegStar size={20} />}
        </button>
      ))}
    </div>
  );
}

function SettingsForm({ initial }: { initial: Settings }) {
  const update = useUpdateSettings();
  const [s, setS] = useState<Settings>(initial);
  const [tab, setTab] = useState<TabId>("contato");
  const [viewReview, setViewReview] = useState<number | null>(null);

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setS((prev) => ({ ...prev, [key]: value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    update.mutate(s);
  };

  return (
    <form onSubmit={onSubmit} className="flex max-w-4xl flex-col gap-xl">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2xs border-b border-ink/10">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-4 py-3 font-display text-[15px] font-semibold transition-colors ${
              tab === t.id
                ? "border-accent text-ink"
                : "border-transparent text-ink/50 hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Contato / endereço */}
      {tab === "contato" && (
        <div className="flex flex-col gap-3xs">
          <h2 className="font-display text-[20px] font-black text-ink">
            Endereço da loja
          </h2>
          <p className="mb-md font-body text-[14px] text-ink/50">
            Endereço exibido para os clientes no site.
          </p>
          <div className="flex flex-col gap-md">
            <Input
              label="CEP"
              value={s.cep}
              onChange={(e) => set("cep", e.target.value)}
            />
            <Input
              label="Rua"
              value={s.street}
              onChange={(e) => set("street", e.target.value)}
            />
            <div className="grid gap-md sm:grid-cols-2">
              <Input
                label="Número"
                value={s.number}
                onChange={(e) => set("number", e.target.value)}
              />
              <Input
                label="Complemento (opcional)"
                value={s.complement}
                onChange={(e) => set("complement", e.target.value)}
              />
            </div>
            <Input
              label="Bairro"
              value={s.neighborhood}
              onChange={(e) => set("neighborhood", e.target.value)}
            />
            <div className="grid gap-md sm:grid-cols-2">
              <Input
                label="Cidade"
                value={s.city}
                onChange={(e) => set("city", e.target.value)}
              />
              <div className="flex flex-col gap-2">
                <span className="font-body text-[14px] font-medium text-ink">
                  UF
                </span>
                <Select
                  value={s.uf || undefined}
                  onValueChange={(v) => set("uf", v)}
                >
                  <SelectTrigger aria-label="UF">
                    <SelectValue placeholder="UF" />
                  </SelectTrigger>
                  <SelectContent>
                    {UFS.map((uf) => (
                      <SelectItem key={uf} value={uf}>
                        {uf}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Input
              label="Telefone"
              value={s.phone}
              onChange={(e) => set("phone", e.target.value)}
            />
            <Input
              label="E-mail"
              value={s.email}
              onChange={(e) => set("email", e.target.value)}
            />
            <Input
              label="Observação de horário (rodapé)"
              value={s.hoursNote}
              onChange={(e) => set("hoursNote", e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Horário de funcionamento */}
      {tab === "horarios" && (
        <div className="flex flex-col gap-md">
          <div className="flex flex-col gap-3xs">
            <h2 className="font-display text-[20px] font-black text-ink">
              Horário de funcionamento
            </h2>
            <p className="font-body text-[14px] text-ink/50">
              Esta é a linha do tempo de abertura e fechamento da loja.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
            <div className="min-w-[580px]">
              <div className="grid grid-cols-[minmax(110px,1fr)_150px_150px_120px] items-center gap-sm border-b border-ink/10 px-md py-sm">
                <span />
                <span className="font-body text-[13px] font-medium text-ink/50">
                  Abertura
                </span>
                <span className="font-body text-[13px] font-medium text-ink/50">
                  Fechamento
                </span>
                <span className="font-body text-[13px] font-medium text-ink/50">
                  Ação
                </span>
              </div>
              {s.hours.map((h, i) => {
                const patch = (p: Partial<Settings["hours"][number]>) =>
                  set(
                    "hours",
                    s.hours.map((x, j) => (j === i ? { ...x, ...p } : x)),
                  );
                return (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: lista editada por índice, sem id estável
                    key={i}
                    className="grid grid-cols-[minmax(110px,1fr)_150px_150px_120px] items-center gap-sm border-b border-ink/5 px-md py-sm last:border-0"
                  >
                    <Select
                      value={h.day || undefined}
                      onValueChange={(v) => patch({ day: v })}
                    >
                      <SelectTrigger aria-label="Dia da semana">
                        <SelectValue placeholder="Dia" />
                      </SelectTrigger>
                      <SelectContent>
                        {WEEKDAYS.map((d) => (
                          <SelectItem key={d} value={d}>
                            {d}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <TimeSelect
                      value={h.open}
                      disabled={!h.enabled}
                      onChange={(v) => patch({ open: v })}
                    />
                    <TimeSelect
                      value={h.close}
                      disabled={!h.enabled}
                      onChange={(v) => patch({ close: v })}
                    />
                    <div className="flex items-center gap-sm">
                      <Switch
                        checked={h.enabled}
                        onChange={(v) => patch({ enabled: v })}
                      />
                      <button
                        type="button"
                        aria-label="Remover dia"
                        onClick={() =>
                          set(
                            "hours",
                            s.hours.filter((_, j) => j !== i),
                          )
                        }
                        className="text-ink/30 hover:text-accent"
                      >
                        <Trash size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              set("hours", [
                ...s.hours,
                { day: "", open: "11:00", close: "22:00", enabled: true },
              ])
            }
            className="flex items-center gap-3xs self-start font-body text-[14px] font-medium text-ink/70 hover:text-ink"
          >
            <Plus size={16} /> Adicionar dia
          </button>
        </div>
      )}

      {/* Redes sociais */}
      {tab === "social" && (
        <div className="flex flex-col gap-md">
          {(
            [
              { key: "facebook", label: "Facebook", Icon: FaFacebookF },
              { key: "instagram", label: "Instagram", Icon: FaInstagram },
              { key: "linkedin", label: "LinkedIn", Icon: FaLinkedinIn },
            ] as const
          ).map(({ key, label, Icon }) => (
            <div key={key} className="flex items-end gap-sm">
              <span className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-xl bg-ink text-cream">
                <Icon size={20} />
              </span>
              <div className="flex-1">
                <Input
                  label={`${label} (URL)`}
                  value={s.social[key]}
                  onChange={(e) =>
                    set("social", { ...s.social, [key]: e.target.value })
                  }
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Avaliações */}
      {tab === "avaliacoes" &&
        (() => {
          const ratings = s.reviews.map((r) => r.rating ?? 5);
          const count = ratings.length;
          const avg = count ? ratings.reduce((a, b) => a + b, 0) / count : 0;
          const dist = [5, 4, 3, 2, 1].map((star) => ({
            star,
            n: ratings.filter((r) => r === star).length,
          }));
          return (
            <div className="flex flex-col gap-md">
              {/* Resumo */}
              <div className="flex flex-col gap-lg rounded-2xl border border-ink/10 bg-white p-md sm:flex-row sm:items-center sm:gap-xl">
                <div className="flex flex-col items-center gap-2xs sm:w-[160px] sm:shrink-0 sm:border-r sm:border-ink/10">
                  <span className="font-display text-[48px] font-black leading-none text-ink">
                    {avg.toFixed(1)}
                  </span>
                  <div className="flex gap-3xs text-accent">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <FaStar
                        key={n}
                        size={16}
                        className={n <= Math.round(avg) ? "" : "opacity-20"}
                      />
                    ))}
                  </div>
                  <span className="font-body text-[13px] text-ink/50">
                    {count} avaliações
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-2xs">
                  {dist.map(({ star, n }) => (
                    <div key={star} className="flex items-center gap-sm">
                      <span className="w-12 font-body text-[13px] text-ink/60">
                        {star} ★
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{
                            width: count ? `${(n / count) * 100}%` : "0%",
                          }}
                        />
                      </div>
                      <span className="w-10 text-right font-body text-[13px] text-ink/50">
                        {n}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lista editável */}
              <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Nota</TableHead>
                      <TableHead>Depoimento</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {s.reviews.length === 0 && (
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          className="text-center text-ink/50"
                        >
                          Nenhuma avaliação cadastrada.
                        </TableCell>
                      </TableRow>
                    )}
                    {s.reviews.map((r, i) => (
                      <TableRow
                        // biome-ignore lint/suspicious/noArrayIndexKey: lista editada por índice, sem id estável
                        key={i}
                      >
                        <TableCell className="font-medium text-ink">
                          {r.name || "—"}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-accent">
                          {r.rating ?? 5} ★
                        </TableCell>
                        <TableCell className="max-w-[320px] truncate text-ink/70">
                          {r.quote || "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-sm">
                            <button
                              type="button"
                              onClick={() => setViewReview(i)}
                              className="font-body text-[14px] font-medium text-accent hover:underline"
                            >
                              Visualizar
                            </button>
                            <ConfirmDialog
                              title={`Excluir a avaliação de ${r.name || "cliente"}?`}
                              description="Essa ação não pode ser desfeita."
                              onConfirm={() =>
                                set(
                                  "reviews",
                                  s.reviews.filter((_, j) => j !== i),
                                )
                              }
                              trigger={
                                <button
                                  type="button"
                                  aria-label="Remover avaliação"
                                  className="text-ink/30 hover:text-accent"
                                >
                                  <Trash size={18} />
                                </button>
                              }
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <button
                type="button"
                onClick={() => {
                  set("reviews", [
                    ...s.reviews,
                    { quote: "", name: "", rating: 5 },
                  ]);
                  setViewReview(s.reviews.length);
                }}
                className="flex items-center gap-3xs self-start font-body text-[14px] font-medium text-ink/70 hover:text-ink"
              >
                <Plus size={16} /> Adicionar avaliação
              </button>
              {viewReview !== null &&
                s.reviews[viewReview] &&
                (() => {
                  const i = viewReview;
                  const r = s.reviews[i];
                  const patch = (p: Partial<Settings["reviews"][number]>) =>
                    set(
                      "reviews",
                      s.reviews.map((x, j) => (j === i ? { ...x, ...p } : x)),
                    );
                  return (
                    <Modal
                      title="Avaliação"
                      onClose={() => setViewReview(null)}
                    >
                      <div className="flex flex-col gap-md">
                        <Input
                          label="Nome do cliente"
                          value={r.name}
                          onChange={(e) => patch({ name: e.target.value })}
                        />
                        <div className="flex flex-col gap-2xs">
                          <span className="font-body text-[14px] font-medium text-ink">
                            Nota
                          </span>
                          <Stars
                            value={r.rating ?? 5}
                            onChange={(v) => patch({ rating: v })}
                          />
                        </div>
                        <div className="flex flex-col gap-2xs">
                          <span className="font-body text-[14px] font-medium text-ink">
                            Depoimento
                          </span>
                          <Textarea
                            value={r.quote}
                            placeholder="Depoimento"
                            onChange={(e) => patch({ quote: e.target.value })}
                            rows={4}
                          />
                        </div>
                        <div className="flex justify-end gap-sm">
                          <ConfirmDialog
                            title={`Excluir a avaliação de ${r.name || "cliente"}?`}
                            description="Essa ação não pode ser desfeita."
                            onConfirm={() => {
                              set(
                                "reviews",
                                s.reviews.filter((_, j) => j !== i),
                              );
                              setViewReview(null);
                            }}
                            trigger={
                              <Button type="button" variant="outline">
                                Excluir
                              </Button>
                            }
                          />
                          <Button
                            type="button"
                            onClick={() => setViewReview(null)}
                          >
                            Concluir
                          </Button>
                        </div>
                      </div>
                    </Modal>
                  );
                })()}
            </div>
          );
        })()}

      <div className="flex items-center gap-md border-t border-ink/10 pt-md">
        <Button type="submit" disabled={update.isPending} className="h-10">
          {update.isPending ? "Salvando…" : "Salvar"}
        </Button>
        {update.isSuccess && (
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

export default function AdminSettings() {
  const settings = useSettings();

  if (settings.isLoading) return <p className="text-ink/50">Carregando…</p>;
  if (settings.isError || !settings.data)
    return (
      <p className="text-accent">Não foi possível carregar as configurações.</p>
    );

  return (
    <div className="flex flex-col gap-md">
      <div className="flex flex-col gap-3xs">
        <h1 className="font-body text-[28px] font-semibold text-foreground">
          Configurações
        </h1>
        <p className="font-body text-[14px] text-ink/50">
          Endereço, contato, redes sociais, horários e avaliações da loja.
        </p>
      </div>
      <SettingsForm initial={settings.data} />
    </div>
  );
}

import { zodResolver } from "@hookform/resolvers/zod";
import { PencilSimple } from "@phosphor-icons/react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Navbar } from "../../components/layout/Navbar";
import { Input } from "../../components/ui/LabeledInput";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { Stepper } from "../../components/ui/Stepper";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { useToast } from "../../contexts/ToastContext";
import { DELIVERY_FEE, useCreateOrder } from "../../hooks/useOrders";
import { formatCurrency } from "../../utils/formatCurrency";

const PAYMENT_METHODS = ["Pix", "Cartão na entrega", "Dinheiro"] as const;
const CHECKOUT_KEY = "codeburger:checkout";
// Carrinho é a etapa 0 (página /carrinho); aqui começamos na Entrega.
const STEP_LABELS = ["Carrinho", "Entrega", "Pagamento"];
// prettier-ignore
const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
const STEP_FIELDS: (keyof CheckoutForm)[][] = [
  [],
  ["name", "email", "phone", "cep", "street", "number", "neighborhood", "city", "uf"],
  ["paymentMethod", "changeFor"],
];

function maskPhone(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

const schema = z.object({
  name: z.string().trim().min(1, "Informe seu nome."),
  email: z.email("Informe um e-mail válido."),
  phone: z.string().trim().min(14, "Informe um telefone válido."),
  cep: z.string().trim().min(8, "Informe o CEP."),
  street: z.string().trim().min(1, "Informe a rua."),
  number: z.string().trim().min(1, "Informe o número."),
  complement: z.string().optional(),
  neighborhood: z.string().trim().min(1, "Informe o bairro."),
  city: z.string().trim().min(1, "Informe a cidade."),
  uf: z.string().trim().min(2, "Selecione a UF."),
  paymentMethod: z.enum(PAYMENT_METHODS, {
    message: "Selecione a forma de pagamento.",
  }),
  changeFor: z.number().positive().optional(),
});
type CheckoutForm = z.infer<typeof schema>;

function readStoredCheckout(): Partial<CheckoutForm> {
  try {
    const raw = localStorage.getItem(CHECKOUT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const { items, totalPrice, clear } = useCart();
  const createOrder = useCreateOrder();
  const [step, setStep] = useState(1); // 1 = Entrega, 2 = Pagamento

  const stored = readStoredCheckout();
  const {
    register,
    control,
    watch,
    trigger,
    getValues,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: stored.name ?? user?.name ?? "",
      email: stored.email ?? user?.email ?? "",
      phone: stored.phone ?? "",
      cep: stored.cep ?? "",
      street: stored.street ?? "",
      number: stored.number ?? "",
      complement: stored.complement ?? "",
      neighborhood: stored.neighborhood ?? "",
      city: stored.city ?? "",
      uf: stored.uf ?? "",
      paymentMethod: stored.paymentMethod,
      changeFor: stored.changeFor,
    },
  });

  const total = totalPrice + DELIVERY_FEE;
  const payment = watch("paymentMethod");
  const last = step === STEP_LABELS.length - 1;

  // Sem itens não há o que pagar.
  if (items.length === 0) return <Navigate to="/carrinho" replace />;

  const next = async () => {
    if (await trigger(STEP_FIELDS[step])) setStep((s) => s + 1);
  };

  const back = () => (step > 1 ? setStep((s) => s - 1) : navigate("/carrinho"));

  const finishOrder = (data: CheckoutForm) => {
    if (
      data.paymentMethod === "Dinheiro" &&
      data.changeFor != null &&
      data.changeFor < total
    ) {
      toast("error", "O troco deve ser maior ou igual ao total.");
      return;
    }
    localStorage.setItem(CHECKOUT_KEY, JSON.stringify(data));

    const address = `${data.street}, ${data.number}${data.complement ? ` - ${data.complement}` : ""} — ${data.neighborhood}, ${data.city}/${data.uf} — CEP ${data.cep}`;
    const customer = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      address,
      paymentMethod: data.paymentMethod,
      ...(data.paymentMethod === "Dinheiro" && data.changeFor != null
        ? { changeFor: data.changeFor }
        : {}),
    };
    const products = items.map((p) => ({ id: p.id, quantity: p.quantity }));
    createOrder.mutate(
      { products, customer },
      {
        onSuccess: (order) => {
          clear();
          toast("success", "Pedido realizado com sucesso!");
          navigate(`/pedido/${order._id}`);
        },
        onError: () =>
          toast("error", "Não foi possível finalizar. Tente novamente."),
      },
    );
  };

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="mx-auto flex max-w-container flex-col gap-xl px-6 py-2xl">
        <h1 className="text-center font-display text-heading-m font-black text-ink">
          Checkout
        </h1>
        <Stepper steps={STEP_LABELS} current={step} />

        <form
          noValidate
          // Evita submit implícito (Enter): só o botão "Pagar" finaliza.
          onSubmit={(e) => e.preventDefault()}
          className="flex flex-col gap-xl lg:flex-row lg:items-start"
        >
          <section className="flex-1 rounded-2xl bg-white p-xl">
            {step === 1 && (
              <>
                <h2 className="mb-md font-display text-[22px] font-black text-ink">
                  Dados de entrega
                </h2>
                {!user && (
                  <p className="mb-sm font-body text-[13px] text-ink/50">
                    Sem conta? Preencha abaixo — criamos uma prévia do seu
                    cadastro.
                  </p>
                )}
                <div className="flex flex-col gap-sm">
                  <div className="grid gap-sm sm:grid-cols-2">
                    <Input
                      label="Nome"
                      placeholder="Seu nome"
                      error={errors.name?.message}
                      {...register("name")}
                    />
                    <Input
                      label="E-mail"
                      type="email"
                      placeholder="seu@email.com"
                      error={errors.email?.message}
                      {...register("email")}
                    />
                  </div>
                  <Controller
                    name="phone"
                    control={control}
                    render={({ field }) => (
                      <Input
                        label="Telefone"
                        placeholder="(11) 90000-0000"
                        inputMode="tel"
                        error={errors.phone?.message}
                        value={field.value ?? ""}
                        onChange={(e) =>
                          field.onChange(maskPhone(e.target.value))
                        }
                      />
                    )}
                  />
                  <div className="grid gap-sm sm:grid-cols-[1fr_1fr]">
                    <Input
                      label="CEP"
                      placeholder="00000-000"
                      error={errors.cep?.message}
                      {...register("cep")}
                    />
                    <Input
                      label="Bairro"
                      error={errors.neighborhood?.message}
                      {...register("neighborhood")}
                    />
                  </div>
                  <Input
                    label="Rua"
                    placeholder="Nome da rua"
                    error={errors.street?.message}
                    {...register("street")}
                  />
                  <div className="grid gap-sm sm:grid-cols-2">
                    <Input
                      label="Número"
                      error={errors.number?.message}
                      {...register("number")}
                    />
                    <Input
                      label="Complemento"
                      placeholder="Opcional"
                      {...register("complement")}
                    />
                  </div>
                  <div className="grid gap-sm sm:grid-cols-[1fr_120px]">
                    <Input
                      label="Cidade"
                      error={errors.city?.message}
                      {...register("city")}
                    />
                    <div className="flex flex-col gap-2">
                      <span className="font-body text-sm text-foreground">
                        UF
                      </span>
                      <Controller
                        name="uf"
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={field.value || undefined}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger aria-invalid={!!errors.uf}>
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
                        )}
                      />
                      {errors.uf && (
                        <span className="font-body text-xs text-destructive">
                          {errors.uf.message}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2 className="mb-md font-display text-[22px] font-black text-ink">
                  Pagamento
                </h2>
                <div className="mb-md flex items-start justify-between gap-md rounded-xl border border-ink/10 p-sm">
                  <div className="font-body text-[13px] text-ink/70">
                    <p className="font-semibold text-ink">
                      {getValues("name")}
                    </p>
                    <p>{getValues("phone")}</p>
                    <p>
                      {getValues("street")}, {getValues("number")} —{" "}
                      {getValues("neighborhood")}, {getValues("city")}/
                      {getValues("uf")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex shrink-0 items-center gap-3xs font-body text-[13px] font-medium text-accent hover:underline"
                  >
                    <PencilSimple size={14} /> Alterar
                  </button>
                </div>

                <div className="flex flex-col gap-sm">
                  <div className="flex flex-col gap-2">
                    <span className="font-body text-sm text-foreground">
                      Forma de pagamento
                    </span>
                    <Controller
                      name="paymentMethod"
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger aria-invalid={!!errors.paymentMethod}>
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {PAYMENT_METHODS.map((m) => (
                              <SelectItem key={m} value={m}>
                                {m}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {errors.paymentMethod && (
                      <span className="font-body text-xs text-destructive">
                        {errors.paymentMethod.message}
                      </span>
                    )}
                  </div>
                  {payment === "Dinheiro" && (
                    <Input
                      label="Troco para (opcional)"
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min={total}
                      placeholder={`Total: ${formatCurrency(total)}`}
                      error={errors.changeFor?.message}
                      {...register("changeFor", {
                        setValueAs: (v) => (v === "" ? undefined : Number(v)),
                      })}
                    />
                  )}
                </div>
              </>
            )}
          </section>

          <aside className="h-fit w-full rounded-2xl bg-white p-xl lg:sticky lg:top-[100px] lg:w-[360px]">
            <h2 className="font-display text-[20px] font-black text-ink">
              Resumo do pedido
            </h2>
            <ul className="my-md flex max-h-[220px] flex-col gap-2xs overflow-y-auto">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex justify-between gap-sm font-body text-[14px] text-ink"
                >
                  <span className="truncate">
                    {item.quantity}× {item.name}
                  </span>
                  <span className="shrink-0 text-ink/60">
                    {formatCurrency(item.priceFinal * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="h-px bg-ink/10" />
            <dl className="my-md flex flex-col gap-xs font-body text-ink">
              <div className="flex justify-between">
                <dt>Produtos</dt>
                <dd>{formatCurrency(totalPrice)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Frete</dt>
                <dd>{formatCurrency(DELIVERY_FEE)}</dd>
              </div>
              <div className="flex justify-between font-display text-[20px] font-semibold">
                <dt>Total</dt>
                <dd>{formatCurrency(total)}</dd>
              </div>
            </dl>

            {last ? (
              <button
                type="button"
                onClick={handleSubmit(finishOrder)}
                disabled={createOrder.isPending}
                className="w-full rounded-xl bg-accent px-6 py-3 font-display text-[18px] font-semibold text-cream hover:bg-accent/90 disabled:opacity-60"
              >
                {createOrder.isPending
                  ? "Finalizando..."
                  : `Pagar ${formatCurrency(total)}`}
              </button>
            ) : (
              <button
                type="button"
                onClick={next}
                className="w-full rounded-xl bg-accent px-6 py-3 font-display text-[18px] font-semibold text-cream hover:bg-accent/90"
              >
                Continuar
              </button>
            )}
            <button
              type="button"
              onClick={back}
              className="mt-sm w-full font-body text-[14px] text-ink/60 hover:text-ink"
            >
              Voltar
            </button>
          </aside>
        </form>
      </main>
    </div>
  );
}

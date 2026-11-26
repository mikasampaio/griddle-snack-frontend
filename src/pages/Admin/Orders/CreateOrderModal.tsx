import { Trash } from "@phosphor-icons/react";
import { type FormEvent, useState } from "react";
import { Modal } from "../../../components/ui/Modal";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { useProducts } from "../../../hooks/useCatalog";
import { useCreateManualOrder } from "../../../hooks/useOrders";
import { formatCurrency } from "../../../utils/formatCurrency";

type OrderItem = { id: number; quantity: number };

export function CreateOrderModal({ onClose }: { onClose: () => void }) {
  const products = useProducts();
  const createOrder = useCreateManualOrder();
  const [customerName, setCustomerName] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [error, setError] = useState<string>();

  const total = items.reduce((sum, item) => {
    const product = products.data?.find(
      (candidate) => candidate.id === item.id,
    );
    return sum + (product?.price ?? 0) * item.quantity;
  }, 0);

  const addItem = () => {
    const id = Number(productId);
    if (!products.data?.some((product) => product.id === id)) {
      setError("Selecione um produto.");
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      setError("Informe uma quantidade válida.");
      return;
    }
    setItems((current) => {
      const existing = current.find((item) => item.id === id);
      return existing
        ? current.map((item) =>
            item.id === id
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          )
        : [...current, { id, quantity }];
    });
    setProductId("");
    setQuantity(1);
    setError(undefined);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = customerName.trim();
    if (!name) {
      setError("Informe o nome do cliente.");
      return;
    }
    if (items.length === 0) {
      setError("Adicione ao menos um produto.");
      return;
    }
    setError(undefined);
    createOrder.mutate(
      { customerName: name, products: items },
      { onSuccess: onClose },
    );
  };

  return (
    <Modal title="Criar pedido" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-5">
        <label
          htmlFor="order-customer"
          className="flex flex-col gap-2 font-body text-sm font-medium text-foreground"
        >
          Nome do cliente
          <Input
            id="order-customer"
            value={customerName}
            onChange={(event) => setCustomerName(event.target.value)}
            placeholder="Ex.: Cliente do balcão"
            maxLength={100}
          />
        </label>

        <div className="flex flex-col gap-2">
          <span className="font-body text-sm font-medium text-foreground">
            Produtos
          </span>
          {products.isLoading && (
            <p className="font-body text-sm text-muted-foreground">
              Carregando produtos…
            </p>
          )}
          {products.isError && (
            <p className="font-body text-sm text-destructive">
              Não foi possível carregar os produtos.
            </p>
          )}
          {products.isSuccess && products.data.length === 0 && (
            <p className="font-body text-sm text-muted-foreground">
              Cadastre um produto antes de criar pedidos.
            </p>
          )}
          {products.data && products.data.length > 0 && (
            <div className="flex flex-wrap items-end gap-2">
              <div className="min-w-[180px] flex-1">
                <Select value={productId} onValueChange={setProductId}>
                  <SelectTrigger aria-label="Produto">
                    <SelectValue placeholder="Selecione um produto" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.data.map((product) => (
                      <SelectItem key={product.id} value={String(product.id)}>
                        {product.name} · {formatCurrency(product.price)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <label
                htmlFor="order-quantity"
                className="flex w-20 flex-col gap-2 font-body text-xs text-muted-foreground"
              >
                Qtd.
                <Input
                  id="order-quantity"
                  type="number"
                  min={1}
                  step={1}
                  value={quantity}
                  onChange={(event) => setQuantity(Number(event.target.value))}
                />
              </label>
              <Button type="button" variant="outline" onClick={addItem}>
                Adicionar
              </Button>
            </div>
          )}
        </div>

        <div className="rounded-md border border-border bg-card">
          {items.length === 0 ? (
            <p className="px-4 py-6 text-center font-body text-sm text-muted-foreground">
              Nenhum produto adicionado.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => {
                const product = products.data?.find(
                  (candidate) => candidate.id === item.id,
                );
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 font-body text-sm"
                  >
                    <span className="min-w-0 flex-1 truncate">
                      {item.quantity} × {product?.name ?? "Produto"}
                    </span>
                    <span className="whitespace-nowrap font-medium">
                      {formatCurrency((product?.price ?? 0) * item.quantity)}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remover ${product?.name ?? "produto"}`}
                      onClick={() =>
                        setItems((current) =>
                          current.filter((entry) => entry.id !== item.id),
                        )
                      }
                    >
                      <Trash size={17} />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <p className="text-right font-body text-sm font-semibold text-foreground">
          Total: {formatCurrency(total)}
        </p>

        {error && (
          <p role="alert" className="font-body text-sm text-destructive">
            {error}
          </p>
        )}
        {createOrder.isError && (
          <p role="alert" className="font-body text-sm text-destructive">
            Não foi possível criar o pedido. Tente novamente.
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={
              createOrder.isPending || products.isLoading || products.isError
            }
          >
            {createOrder.isPending ? "Criando…" : "Criar pedido"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

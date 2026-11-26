const formatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

// O backend já entrega o preço em reais (o front antigo formata o valor direto).
export function formatCurrency(value: number): string {
  return formatter.format(value);
}

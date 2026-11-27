import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export const DELIVERY_FEE = 5;

export type OrderProduct = {
  id: number;
  name: string;
  price: number;
  category: string;
  url: string;
  quantity: number;
};

export type OrderCustomer = {
  name: string;
  email: string;
  phone: string;
  address: string;
  paymentMethod: string;
  changeFor?: number;
};

export type Order = {
  _id: string;
  user: { id: string; name: string };
  customer?: Omit<OrderCustomer, "name">;
  products: OrderProduct[];
  status: string;
  createdAt: string;
};

export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: async () => (await api.get<Order[]>("/orders")).data,
  });
}

// Pedidos do usuário logado (acompanha mudanças de status).
export function useMyOrders() {
  return useQuery({
    queryKey: ["my-orders"],
    queryFn: async () => (await api.get<Order[]>("/orders/mine")).data,
    refetchInterval: 15000,
  });
}

// Acompanhamento em tempo real: refaz a busca a cada 5s.
export function useOrder(id: string) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: async () => (await api.get<Order>(`/orders/${id}`)).data,
    enabled: !!id,
    refetchInterval: 5000,
  });
}

export function useCreateOrder() {
  return useMutation({
    mutationFn: async (input: {
      products: { id: number; quantity: number }[];
      customer: OrderCustomer;
    }) => (await api.post<Order>("/orders", input)).data,
  });
}

export function useCreateManualOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      customerName: string;
      products: { id: number; quantity: number }[];
    }) => (await api.post<Order>("/orders", input)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      (await api.put(`/orders/${id}`, { status })).data,
    // Optimistic: move o card na hora e desfaz se a API falhar.
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ["orders"] });
      const prev = queryClient.getQueryData<Order[]>(["orders"]);
      queryClient.setQueryData<Order[]>(["orders"], (old) =>
        old?.map((o) => (o._id === id ? { ...o, status } : o)),
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["orders"], ctx.prev);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
  });
}

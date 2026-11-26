import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export type ProductInput = {
  name: string;
  price: number;
  category_id: number;
  offer: boolean;
  discount_type: "percentage" | "value" | "";
  discount_value: number;
  discount_expires_at: string;
  description: string;
  ingredients: string[];
  file?: File | null;
};

function toFormData(input: ProductInput): FormData {
  const fd = new FormData();
  fd.append("name", input.name);
  fd.append("price", String(input.price));
  fd.append("category_id", String(input.category_id));
  fd.append("offer", String(input.offer));
  // desconto só vai quando em oferta; vazio = ausente para a API
  fd.append("discount_type", input.offer ? input.discount_type : "");
  fd.append(
    "discount_value",
    input.offer && input.discount_value > 0 ? String(input.discount_value) : "",
  );
  fd.append(
    "discount_expires_at",
    input.offer ? input.discount_expires_at : "",
  );
  fd.append("description", input.description);
  fd.append("ingredients", JSON.stringify(input.ingredients));
  if (input.file) fd.append("file", input.file);
  return fd;
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ProductInput) =>
      (await api.post("/products", toFormData(input))).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: number; input: ProductInput }) =>
      (await api.put(`/products/${id}`, toFormData(input))).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/products/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, file }: { name: string; file: File }) => {
      const fd = new FormData();
      fd.append("name", name);
      fd.append("file", file);
      return (await api.post("/categories", fd)).data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["categories"] }),
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      name,
      file,
    }: {
      id: number;
      name: string;
      file?: File | null;
    }) => {
      const fd = new FormData();
      fd.append("name", name);
      if (file) fd.append("file", file);
      return (await api.put(`/categories/${id}`, fd)).data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["categories"] }),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/categories/${id}`);
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["categories"] }),
  });
}

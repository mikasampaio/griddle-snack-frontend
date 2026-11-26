import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

export type Category = {
  id: number;
  name: string;
  url?: string;
};

export type Product = {
  id: number;
  name: string;
  price: number;
  url: string;
  priceFinal: number;
  offer: boolean;
  discount_type?: "percentage" | "value" | null;
  discount_value?: number | null;
  discount_expires_at?: string | null;
  discountActive: boolean;
  description?: string;
  ingredients: string[];
  averageRating: number | null;
  reviewCount: number;
  category: Category;
};

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await api.get<Category[]>("/categories")).data,
  });
}

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => (await api.get<Product[]>("/products")).data,
  });
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: ["products", id],
    queryFn: async () => (await api.get<Product>(`/products/${id}`)).data,
    enabled: Number.isInteger(id) && id > 0,
  });
}

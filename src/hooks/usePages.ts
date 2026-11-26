import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export type Page = {
  id: number;
  slug: string;
  title: string;
  content: string;
  updatedAt: string;
};

export function usePages() {
  return useQuery({
    queryKey: ["pages"],
    queryFn: async () => (await api.get<Page[]>("/pages")).data,
  });
}

export function usePage(slug?: string) {
  return useQuery({
    queryKey: ["pages", slug],
    queryFn: async () => (await api.get<Page>(`/pages/${slug}`)).data,
    enabled: !!slug,
  });
}

export function useUpdatePage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      slug,
      title,
      content,
    }: {
      slug: string;
      title: string;
      content: string;
    }) => (await api.put<Page>(`/pages/${slug}`, { title, content })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["pages"] }),
  });
}

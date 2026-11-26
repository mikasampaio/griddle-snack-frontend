import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export type Review = {
  id: number;
  product_id: number;
  user_id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: { id: string; name: string };
};

export type ReviewInput = { rating: number; comment: string };

export function useReviews(productId: number) {
  return useQuery({
    queryKey: ["reviews", productId],
    queryFn: async () =>
      (await api.get<Review[]>(`/products/${productId}/reviews`)).data,
    enabled: Number.isInteger(productId) && productId > 0,
  });
}

function useInvalidateReviews(productId: number) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["reviews", productId] });
    queryClient.invalidateQueries({ queryKey: ["products"] });
  };
}

export function useCreateReview(productId: number) {
  const onSuccess = useInvalidateReviews(productId);
  return useMutation({
    mutationFn: async (input: ReviewInput) =>
      (await api.post<Review>(`/products/${productId}/reviews`, input)).data,
    onSuccess,
  });
}

export function useUpdateReview(productId: number) {
  const onSuccess = useInvalidateReviews(productId);
  return useMutation({
    mutationFn: async ({ id, input }: { id: number; input: ReviewInput }) =>
      (await api.put<Review>(`/products/${productId}/reviews/${id}`, input))
        .data,
    onSuccess,
  });
}

export function useDeleteReview(productId: number) {
  const onSuccess = useInvalidateReviews(productId);
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/products/${productId}/reviews/${id}`);
    },
    onSuccess,
  });
}

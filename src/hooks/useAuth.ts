import { useMutation } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { LoginForm, RegisterForm } from "../schemas/auth";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  admin: boolean;
  token: string;
};

export function useLogin() {
  return useMutation({
    mutationFn: async (payload: LoginForm) => {
      const { data } = await api.post<AuthUser>("/sessions", payload);
      return data;
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: async ({ name, email, password }: RegisterForm) => {
      const { data } = await api.post("/users", { name, email, password });
      return data;
    },
  });
}

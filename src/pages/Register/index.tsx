import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../../components/layout/AuthLayout";
import { Input } from "../../components/ui/LabeledInput";
import { PasswordInput } from "../../components/ui/PasswordInput";
import { useToast } from "../../contexts/ToastContext";
import { useRegister } from "../../hooks/useAuth";
import { type RegisterForm, registerSchema } from "../../schemas/auth";

// Mensagem vinda da API; cai no texto genérico quando não houver.
function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 409) return "E-mail já cadastrado.";
    const apiError = error.response?.data?.error;
    if (Array.isArray(apiError)) return apiError.join(" ");
    if (typeof apiError === "string") return apiError;
  }
  return "Não foi possível criar a conta. Tente novamente.";
}

export default function Register() {
  const navigate = useNavigate();
  const toast = useToast();
  const createAccount = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onSubmit = (data: RegisterForm) =>
    createAccount.mutate(data, {
      onSuccess: () => {
        toast("success", "Conta criada com sucesso! Faça login para entrar.");
        navigate("/login", { replace: true });
      },
      onError: (error) => toast("error", errorMessage(error)),
    });

  return (
    <AuthLayout title="Criar conta">
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-md"
      >
        <Input
          label="Nome"
          type="text"
          placeholder="Seu nome"
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label="E-mail"
          type="email"
          placeholder="seu@email.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <PasswordInput
          label="Senha"
          placeholder="Mínimo 6 caracteres"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordInput
          label="Confirmar senha"
          placeholder="Repita a senha"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <button
          type="submit"
          disabled={createAccount.isPending}
          className="mt-2xs rounded-xl bg-accent px-6 py-3 font-display text-[20px] font-semibold text-cream transition-colors hover:bg-accent/90 disabled:opacity-60"
        >
          {createAccount.isPending ? "Criando..." : "Criar conta"}
        </button>
      </form>

      <p className="mt-xl font-body text-[14px] text-ink/60">
        Já tem conta?{" "}
        <Link to="/login" className="font-medium text-accent hover:underline">
          Entrar
        </Link>
      </p>
    </AuthLayout>
  );
}

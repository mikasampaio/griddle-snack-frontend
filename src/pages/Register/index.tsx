import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../../components/layout/AuthLayout";
import { Input } from "../../components/ui/LabeledInput";
import { useRegister } from "../../hooks/useAuth";
import { type RegisterForm, registerSchema } from "../../schemas/auth";

function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error) && error.response?.status === 409) {
    return "E-mail já cadastrado.";
  }
  return "Não foi possível criar a conta. Tente novamente.";
}

export default function Register() {
  const navigate = useNavigate();
  const createAccount = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onSubmit = (data: RegisterForm) =>
    createAccount.mutate(data, {
      onSuccess: () => navigate("/login", { replace: true }),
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
        <Input
          label="Senha"
          type="password"
          placeholder="Mínimo 6 caracteres"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Input
          label="Confirmar senha"
          type="password"
          placeholder="Repita a senha"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        {createAccount.isError && (
          <p className="rounded-xl bg-accent/10 px-4 py-3 font-body text-[14px] text-accent">
            {errorMessage(createAccount.error)}
          </p>
        )}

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

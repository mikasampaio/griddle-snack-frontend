import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../../components/layout/AuthLayout";
import { Input } from "../../components/ui/LabeledInput";
import { PasswordInput } from "../../components/ui/PasswordInput";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { useLogin } from "../../hooks/useAuth";
import { type LoginForm, loginSchema } from "../../schemas/auth";

export default function Login() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const toast = useToast();
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = (data: LoginForm) =>
    login.mutate(data, {
      onSuccess: (user) => {
        signIn(user);
        toast("success", `Bem-vindo(a), ${user.name}!`);
        navigate(user.admin ? "/admin/pedidos" : "/", { replace: true });
      },
    });

  return (
    <AuthLayout title="Entrar na conta">
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-md"
      >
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
          placeholder="Sua senha"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />

        {login.isError && (
          <p className="rounded-xl bg-accent/10 px-4 py-3 font-body text-[14px] text-accent">
            E-mail ou senha inválidos.
          </p>
        )}

        <button
          type="submit"
          disabled={login.isPending}
          className="mt-2xs rounded-xl bg-accent px-6 py-3 font-display text-[20px] font-semibold text-cream transition-colors hover:bg-accent/90 disabled:opacity-60"
        >
          {login.isPending ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <p className="mt-xl font-body text-[14px] text-ink/60">
        Não tem conta?{" "}
        <Link
          to="/register"
          className="font-medium text-accent hover:underline"
        >
          Criar conta
        </Link>
      </p>
    </AuthLayout>
  );
}

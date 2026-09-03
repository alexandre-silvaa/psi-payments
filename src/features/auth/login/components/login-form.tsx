import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { useLogin } from "../hooks/use-login";

export function LoginForm() {
  const { form, onSubmit, isPending } = useLogin();
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label
          htmlFor="email"
          className="text-xs font-medium text-foreground/90"
        >
          E-mail
        </Label>
        <div className="relative">
          <Mail className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            id="email"
            type="email"
            placeholder="nome@exemplo.com"
            className="pl-9 h-10 bg-background/50 border-input/80 focus-visible:ring-primary/20 transition-all duration-200"
            disabled={isPending}
            {...register("email")}
          />
        </div>
        {errors.email && (
          <p className="text-xs text-destructive mt-1 font-medium">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label
            htmlFor="password"
            className="text-xs font-medium text-foreground/90"
          >
            Senha
          </Label>
        </div>
        <div className="relative">
          <Lock className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            className="pl-9 h-10 bg-background/50 border-input/80 focus-visible:ring-primary/20 transition-all duration-200"
            disabled={isPending}
            {...register("password")}
          />
        </div>
        {errors.password && (
          <p className="text-xs text-destructive mt-1 font-medium">
            {errors.password.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full h-10 font-medium tracking-wide shadow-sm hover:shadow transition-all duration-200 group"
        loading={isPending}
      >
        Entrar
        <ArrowRight className="ml-2 size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      </Button>

      <div className="text-center pt-2">
        <p className="text-xs text-muted-foreground">
          Não tem uma conta?{" "}
          <Link
            to="/signup"
            className="font-medium text-primary hover:underline underline-offset-4 transition-colors"
          >
            Cadastre-se gratuitamente
          </Link>
        </p>
      </div>
    </form>
  );
}

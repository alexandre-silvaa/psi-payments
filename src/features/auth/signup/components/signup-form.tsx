import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { ArrowRight, Loader2, Lock, Mail, User } from "lucide-react";
import { Link } from "react-router-dom";
import { useSignUp } from "../hooks/use-signup";

export function SignUpForm() {
  const { form, onSubmit, isPending } = useSignUp();
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="name" className="text-xs font-medium text-foreground/90">
          Nome completo
        </Label>
        <div className="relative">
          <User className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            id="name"
            type="text"
            placeholder="Dra. Mariana Silva"
            className="pl-9 h-10 bg-background/50 border-input/80 focus-visible:ring-primary/20 transition-all duration-200"
            disabled={isPending}
            {...register("name")}
          />
        </div>
        {errors.name && (
          <p className="text-xs text-destructive mt-1 font-medium">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email" className="text-xs font-medium text-foreground/90">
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
          <p className="text-xs text-destructive mt-1 font-medium">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password" className="text-xs font-medium text-foreground/90">
          Senha
        </Label>
        <div className="relative">
          <Lock className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            id="password"
            type="password"
            placeholder="Mínimo 6 caracteres"
            className="pl-9 h-10 bg-background/50 border-input/80 focus-visible:ring-primary/20 transition-all duration-200"
            disabled={isPending}
            {...register("password")}
          />
        </div>
        {errors.password && (
          <p className="text-xs text-destructive mt-1 font-medium">{errors.password.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="confirmPassword" className="text-xs font-medium text-foreground/90">
          Confirmar Senha
        </Label>
        <div className="relative">
          <Lock className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            id="confirmPassword"
            type="password"
            placeholder="Repita a senha"
            className="pl-9 h-10 bg-background/50 border-input/80 focus-visible:ring-primary/20 transition-all duration-200"
            disabled={isPending}
            {...register("confirmPassword")}
          />
        </div>
        {errors.confirmPassword && (
          <p className="text-xs text-destructive mt-1 font-medium">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full h-10 font-medium tracking-wide shadow-sm hover:shadow transition-all duration-200 group mt-2"
        disabled={isPending}
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 size-4 animate-spin" />
            Criando conta...
          </>
        ) : (
          <>
            Criar conta
            <ArrowRight className="ml-2 size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </>
        )}
      </Button>

      <div className="text-center pt-2">
        <p className="text-xs text-muted-foreground">
          Já possui uma conta?{" "}
          <Link
            to="/login"
            className="font-medium text-primary hover:underline underline-offset-4 transition-colors"
          >
            Fazer login
          </Link>
        </p>
      </div>
    </form>
  );
}

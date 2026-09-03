import { LoginForm } from "../components/login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Sparkles, ShieldCheck } from "lucide-react";

export function LoginPage() {
  return (
    <div className="min-h-screen min-h-[100dvh] w-full flex items-center justify-center bg-gradient-to-br from-background via-muted/20 to-background px-4 py-8 sm:px-6 lg:px-8 relative overflow-x-hidden">
      {/* Decorative ambient background glows */}
      <div className="absolute top-1/4 -left-32 w-72 sm:w-96 h-72 sm:h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-72 sm:w-96 h-72 sm:h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-sm sm:max-w-md relative z-10 my-auto">
        {/* Brand header */}
        <div className="flex flex-col items-center mb-6 sm:mb-8 text-center space-y-2">
          <div className="size-11 sm:size-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-inner">
            <Sparkles className="size-5 sm:size-6 text-primary" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">Psi Payments</h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xs px-2">
            Gestão simplificada e inteligente de pagamentos para psicólogos.
          </p>
        </div>

        {/* Login Card */}
        <Card className="border-border/60 bg-card/80 backdrop-blur-xl shadow-xl shadow-foreground/5 transition-all duration-300">
          <CardHeader className="space-y-1 pb-3 sm:pb-4 px-4 sm:px-6 pt-5 sm:pt-6">
            <CardTitle className="text-lg sm:text-xl font-semibold tracking-tight">Entrar na conta</CardTitle>
            <CardDescription className="text-xs">
              Digite seu e-mail e senha para acessar seu painel
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 pb-5 sm:pb-6">
            <LoginForm />
          </CardContent>
        </Card>

        {/* Footer info */}
        <div className="mt-6 sm:mt-8 flex items-center justify-center gap-1.5 text-[11px] sm:text-xs text-muted-foreground/80 text-center px-4">
          <ShieldCheck className="size-3.5 shrink-0" />
          <span>Ambiente seguro com criptografia de ponta a ponta</span>
        </div>
      </div>
    </div>
  );
}

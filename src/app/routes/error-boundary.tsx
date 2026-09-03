import { isRouteErrorResponse, useRouteError, Link } from "react-router-dom";
import { Button } from "@/shared/components/ui/button";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

function getErrorDetails(error: unknown) {
  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      return {
        title: "Página não encontrada",
        message: "A página que você está procurando não existe ou foi movida.",
      };
    }

    return {
      title: `Erro ${error.status}`,
      message: error.statusText || "Erro na resposta da rota.",
    };
  }

  if (error instanceof Error) {
    return {
      title: "Ocorreu um erro inesperado",
      message: error.message,
    };
  }

  return {
    title: "Ocorreu um erro inesperado",
    message: "Algo deu errado durante a navegação ou renderização da tela.",
  };
}

export function RouteErrorBoundary() {
  const error = useRouteError();
  const { title, message } = getErrorDetails(error);

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-background">
      <div className="max-w-md w-full text-center space-y-5 rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-lg">
        <div className="mx-auto size-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
          <AlertTriangle className="size-6" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground break-words">
            {message}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            className="w-full sm:w-auto"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="size-3.5 mr-2" />
            Recarregar página
          </Button>
          <Button
            size="sm"
            className="w-full sm:w-auto"
            render={<Link to="/" />}
          >
            <Home className="size-3.5 mr-2" />
            Voltar ao Início
          </Button>
        </div>
      </div>
    </div>
  );
}

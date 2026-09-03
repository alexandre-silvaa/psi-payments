import { useIsFetching } from "@tanstack/react-query";

/**
 * Barra de progresso global no topo da tela ativa apenas durante carregamento inicial (queries pendentes).
 * Filtra background refetches através de query.state.status === "pending".
 */
export function GlobalLoadingIndicator() {
  const isInitialLoading = useIsFetching({
    predicate: (query) => query.state.status === "pending",
  }) > 0;

  if (!isInitialLoading) {
    return null;
  }

  return (
    <div
      role="status"
      aria-label="Carregando..."
      className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-primary/20 pointer-events-none"
    >
      <div className="h-full w-full bg-primary origin-left animate-pulse" />
    </div>
  );
}

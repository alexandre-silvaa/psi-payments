import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/shared/components/ui/native-select";
import { cn } from "@/shared/lib/utils";

interface ListPaginationProps {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  onNext: () => void;
  onPrevious: () => void;
  /** Omitir para esconder o seletor de linhas por página. */
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  disabled?: boolean;
  /** Ex.: ["paciente", "pacientes"]. */
  itemLabel?: [singular: string, plural: string];
  className?: string;
}

/** Rodapé de paginação para listas que usam `usePaginatedQuery`. */
export function ListPagination({
  page,
  totalPages,
  total,
  pageSize,
  hasNextPage,
  hasPreviousPage,
  onNext,
  onPrevious,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  disabled,
  itemLabel = ["registro", "registros"],
  className,
}: ListPaginationProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-t border-border p-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span>
          {total} {total === 1 ? itemLabel[0] : itemLabel[1]}
        </span>
        {onPageSizeChange && (
          <>
            <span aria-hidden>·</span>
            <label className="flex items-center gap-1.5">
              Por página
              <NativeSelect
                size="sm"
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
              >
                {pageSizeOptions.map((size) => (
                  <NativeSelectOption key={size} value={size}>
                    {size}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
          </>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <span>
          Página {page} de {Math.max(totalPages, 1)}
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={onPrevious}
            disabled={!hasPreviousPage || disabled}
            aria-label="Página anterior"
          >
            <ChevronLeft className="size-3.5" />
            <span className="hidden sm:inline">Anterior</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onNext}
            disabled={!hasNextPage || disabled}
            aria-label="Próxima página"
          >
            <span className="hidden sm:inline">Próxima</span>
            <ChevronRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

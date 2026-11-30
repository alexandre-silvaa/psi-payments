import { Badge } from "@/shared/components/ui/badge";
import { cn } from "@/shared/lib/utils";

export function CustomerStatusBadge({
  isActive,
  className,
}: {
  isActive: boolean;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        isActive
          ? "border-success/30 bg-success/10 text-success"
          : "bg-muted text-muted-foreground",
        className,
      )}
    >
      {isActive ? "Ativo" : "Inativo"}
    </Badge>
  );
}

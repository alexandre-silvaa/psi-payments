import { useState } from "react";
import { addMonths, format, parse } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { useGeneratePayments } from "../hooks/use-generate-payments";

interface GeneratePaymentsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Presente = gera apenas para este plano (página do paciente). */
  planId?: string;
  /** Mês inicial no formato YYYY-MM (padrão: mês atual). */
  defaultMonth?: string;
  title?: string;
  cancelLabel?: string;
}

export function GeneratePaymentsDialog({
  open,
  onOpenChange,
  planId,
  defaultMonth,
  title = "Gerar cobranças do mês",
  cancelLabel = "Cancelar",
}: GeneratePaymentsDialogProps) {
  // <input type="month"> trabalha com "YYYY-MM".
  const [month, setMonth] = useState(
    () => defaultMonth ?? format(new Date(), "yyyy-MM"),
  );
  const generate = useGeneratePayments();

  const monthLabel = month
    ? format(parse(month, "yyyy-MM", new Date()), "MMMM 'de' yyyy", { locale: ptBR })
    : "";

  const handleGenerate = () => {
    generate.mutate(
      { month: `${month}-01`, planId },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {planId
              ? "Cria as cobranças do plano ativo deste paciente para o mês escolhido."
              : "Cria as cobranças de todos os planos ativos (mensalidades e pacotes) para o mês escolhido."}{" "}
            Cobranças já geradas, inclusive canceladas, não são duplicadas. Sessões avulsas continuam manuais.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1.5">
          <Label htmlFor="generate-month">Mês de competência</Label>
          <Input
            id="generate-month"
            type="month"
            value={month}
            max={format(addMonths(new Date(), 12), "yyyy-MM")}
            onChange={(e) => setMonth(e.target.value)}
          />
          {monthLabel && (
            <p className="text-xs capitalize text-muted-foreground">{monthLabel}</p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={generate.isPending}>
            {cancelLabel}
          </Button>
          <Button onClick={handleGenerate} loading={generate.isPending} disabled={!month}>
            Gerar cobranças
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

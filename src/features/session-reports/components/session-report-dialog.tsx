import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { AlertTriangle, Trash2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import {
  useDeleteSessionReport,
  useUpdateSessionReport,
} from "../hooks/use-session-reports";
import {
  linesToList,
  listToLines,
  sessionReportFormSchema,
  type SessionReportFormData,
} from "../schemas/session-report-form.schema";
import type {
  SessionReport,
  SessionReportStatus,
} from "../types/session-report.types";

interface SessionReportDialogProps {
  report: SessionReport | null;
  customerId: string;
  onOpenChange: (open: boolean) => void;
}

export function SessionReportDialog({
  report,
  customerId,
  onOpenChange,
}: SessionReportDialogProps) {
  return (
    <Dialog open={!!report} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Relatório de atendimento</DialogTitle>
          <DialogDescription>
            {report?.status === "FINAL"
              ? "Relatório finalizado. Você ainda pode corrigir o conteúdo."
              : "Rascunho gerado pela IA a partir do seu áudio. Revise e corrija antes de finalizar."}
          </DialogDescription>
        </DialogHeader>
        {report && (
          <SessionReportForm
            key={report.id}
            report={report}
            customerId={customerId}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function SessionReportForm({
  report,
  customerId,
  onDone,
}: {
  report: SessionReport;
  customerId: string;
  onDone: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const update = useUpdateSessionReport(customerId);
  const remove = useDeleteSessionReport(customerId);
  const isBusy = update.isPending || remove.isPending;

  const form = useForm<SessionReportFormData>({
    resolver: yupResolver(sessionReportFormSchema),
    defaultValues: {
      sessionDate: report.session_date,
      summary: report.summary,
      emotionalState: report.emotional_state,
      mainTopics: listToLines(report.main_topics),
      interventions: listToLines(report.interventions),
      riskFlags: listToLines(report.risk_flags),
      nextSteps: listToLines(report.next_steps),
    },
  });
  const {
    register,
    control,
    formState: { errors },
  } = form;
  const riskFlags = linesToList(useWatch({ control, name: "riskFlags" }) ?? "");

  const save = (status: SessionReportStatus) =>
    form.handleSubmit((data) =>
      update.mutate(
        {
          id: report.id,
          data: {
            status,
            session_date: data.sessionDate,
            summary: data.summary,
            emotional_state: data.emotionalState,
            main_topics: linesToList(data.mainTopics),
            interventions: linesToList(data.interventions),
            risk_flags: linesToList(data.riskFlags),
            next_steps: linesToList(data.nextSteps),
          },
        },
        { onSuccess: onDone },
      ),
    )();

  return (
    <form className="space-y-4" noValidate onSubmit={(e) => e.preventDefault()}>
      {riskFlags.length > 0 && (
        <div className="flex gap-2 rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">Sinais de risco registrados</p>
            <ul className="mt-1 list-disc pl-4">
              {riskFlags.map((flag) => (
                <li key={flag}>{flag}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="space-y-1.5 sm:max-w-48">
        <Label htmlFor="sessionDate">Data da sessão *</Label>
        <Input id="sessionDate" type="date" disabled={isBusy} {...register("sessionDate")} />
        {errors.sessionDate && (
          <p className="text-xs font-medium text-destructive">{errors.sessionDate.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="summary">Resumo da sessão *</Label>
        <Textarea
          id="summary"
          className="min-h-28"
          disabled={isBusy}
          aria-invalid={!!errors.summary}
          {...register("summary")}
        />
        {errors.summary && (
          <p className="text-xs font-medium text-destructive">{errors.summary.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="emotionalState">Estado emocional</Label>
        <Textarea id="emotionalState" disabled={isBusy} {...register("emotionalState")} />
      </div>

      <p className="text-xs text-muted-foreground">Nos campos abaixo, use uma linha por item.</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <ListField id="mainTopics" label="Temas principais" disabled={isBusy} register={register} />
        <ListField id="interventions" label="Intervenções" disabled={isBusy} register={register} />
        <ListField id="riskFlags" label="Sinais de risco" disabled={isBusy} register={register} />
        <ListField id="nextSteps" label="Próximos passos" disabled={isBusy} register={register} />
      </div>

      {report.transcript && (
        <details className="rounded-lg border border-border p-3 text-sm">
          <summary className="cursor-pointer font-medium text-muted-foreground">
            Transcrição original do áudio
          </summary>
          <p className="mt-2 whitespace-pre-wrap text-foreground">{report.transcript}</p>
        </details>
      )}

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
        {confirmDelete ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Excluir relatório e áudio?</span>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              loading={remove.isPending}
              onClick={() => remove.mutate(report, { onSuccess: onDone })}
            >
              Excluir
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
              Voltar
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="ghost"
            className="text-destructive"
            disabled={isBusy}
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 className="size-4" />
            Excluir
          </Button>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          {report.status === "DRAFT" && (
            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              loading={update.isPending && update.variables?.data.status === "DRAFT"}
              onClick={() => save("DRAFT")}
            >
              Salvar rascunho
            </Button>
          )}
          <Button
            type="button"
            disabled={isBusy}
            loading={update.isPending && update.variables?.data.status === "FINAL"}
            onClick={() => save("FINAL")}
          >
            {report.status === "FINAL" ? "Salvar" : "Finalizar relatório"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function ListField({
  id,
  label,
  disabled,
  register,
}: {
  id: "mainTopics" | "interventions" | "riskFlags" | "nextSteps";
  label: string;
  disabled: boolean;
  register: ReturnType<typeof useForm<SessionReportFormData>>["register"];
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Textarea id={id} disabled={disabled} {...register(id)} />
    </div>
  );
}

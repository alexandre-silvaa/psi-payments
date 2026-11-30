import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { format, parseISO } from "date-fns";
import {
  Bot,
  FileAudio,
  Loader2,
  Mic,
  Paperclip,
  SendHorizontal,
  ShieldCheck,
  Square,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Textarea } from "@/shared/components/ui/textarea";
import { cn } from "@/shared/lib/utils";
import { useAudioRecorder } from "../hooks/use-audio-recorder";
import {
  useAskPatientHistory,
  usePatientMessages,
  useSendSessionAudio,
} from "../hooks/use-patient-chat";
import { useSessionReport } from "../hooks/use-session-reports";
import { MAX_AUDIO_BYTES } from "../repository/session-report.repository";
import { SessionReportDialog } from "./session-report-dialog";
import type { PatientAiMessage } from "../types/session-report.types";

function todayISODate() {
  return format(new Date(), "yyyy-MM-dd");
}

function formatElapsed(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function PatientAiChat({ customerId }: { customerId: string }) {
  const [question, setQuestion] = useState("");
  const [sessionDate, setSessionDate] = useState(todayISODate);
  const [openReportId, setOpenReportId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: messages, isLoading } = usePatientMessages(customerId);
  const sendAudio = useSendSessionAudio(customerId);
  const ask = useAskPatientHistory(customerId);
  const recorder = useAudioRecorder();
  const { data: openReport } = useSessionReport(customerId, openReportId);

  const isBusy = sendAudio.isPending || ask.isPending;
  const isRecording = recorder.status === "recording";

  // Mantém a conversa rolada até a última mensagem.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages?.length, isBusy]);

  const submitAudio = (audio: Blob) => {
    if (audio.size > MAX_AUDIO_BYTES) {
      toast.error("O áudio deve ter no máximo 25 MB.");
      return;
    }
    sendAudio.mutate({ audio, sessionDate });
  };

  const handleRecordClick = async () => {
    if (isRecording) {
      const audio = await recorder.stop();
      if (audio) submitAudio(audio);
      return;
    }
    try {
      await recorder.start();
    } catch {
      toast.error("Não foi possível acessar o microfone. Verifique a permissão do navegador.");
    }
  };

  const handleFileChange = (file: File | undefined) => {
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (!file) return;
    if (!file.type.startsWith("audio/")) {
      toast.error("Selecione um arquivo de áudio.");
      return;
    }
    submitAudio(file);
  };

  const handleAsk = () => {
    const text = question.trim();
    if (!text || isBusy) return;
    ask.mutate(text, { onSuccess: () => setQuestion("") });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleAsk();
    }
  };

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b border-border py-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bot className="size-4 text-primary" />
          Assistente do paciente
        </CardTitle>
        <CardDescription>
          Grave ou envie o áudio da sessão para gerar o relatório, ou pergunte sobre o histórico.
        </CardDescription>
      </CardHeader>

      {/* Conversa */}
      <div className="max-h-[28rem] min-h-48 space-y-3 overflow-y-auto p-4" aria-live="polite">
        {isLoading ? (
          <>
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="ml-auto h-12 w-2/3" />
          </>
        ) : !messages?.length && !isBusy ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
            <FileAudio className="size-7 text-muted-foreground/50" />
            <p>Nenhuma conversa ainda.</p>
            <p className="max-w-sm text-xs">
              Depois da sessão, grave um áudio contando o que aconteceu. A IA transcreve e monta
              um rascunho de relatório para você revisar.
            </p>
          </div>
        ) : (
          messages?.map((message) => (
            <ChatBubble key={message.id} message={message} onOpenReport={setOpenReportId} />
          ))
        )}

        {sendAudio.isPending && (
          <PendingBubble side="user" label="Enviando e transcrevendo o áudio..." />
        )}
        {ask.isPending && (
          <>
            <div className="ml-auto max-w-[85%] rounded-lg bg-primary px-3 py-2 text-sm whitespace-pre-wrap text-primary-foreground">
              {ask.variables}
            </div>
            <PendingBubble side="assistant" label="Consultando o histórico..." />
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <div className="space-y-3 border-t border-border p-4">
        {isRecording ? (
          <div className="flex items-center gap-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2">
            <span className="size-2.5 animate-pulse rounded-full bg-danger" aria-hidden />
            <span className="text-sm font-medium text-danger tabular-nums">
              Gravando {formatElapsed(recorder.elapsedSeconds)}
            </span>
            <div className="ml-auto flex gap-2">
              <Button variant="ghost" size="sm" onClick={recorder.cancel}>
                <X className="size-3.5" />
                Descartar
              </Button>
              <Button size="sm" onClick={handleRecordClick}>
                <Square className="size-3.5" />
                Parar e enviar
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-end gap-2">
            <Textarea
              aria-label="Pergunta sobre o histórico do paciente"
              placeholder="Pergunte sobre o histórico (ex.: como evoluiu a ansiedade nas últimas sessões?)"
              className="max-h-40 min-h-10 resize-none"
              value={question}
              disabled={isBusy}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <Button
              size="icon"
              aria-label="Enviar pergunta"
              disabled={!question.trim() || isBusy}
              onClick={handleAsk}
            >
              <SendHorizontal className="size-4" />
            </Button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={isBusy || recorder.status === "unsupported" || isRecording}
              onClick={handleRecordClick}
            >
              <Mic className="size-3.5" />
              Gravar áudio
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={isBusy || isRecording}
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip className="size-3.5" />
              Enviar arquivo
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="chat-session-date" className="text-xs text-muted-foreground">
              Sessão de
            </Label>
            <Input
              id="chat-session-date"
              type="date"
              className="h-8 w-36 text-xs"
              value={sessionDate}
              max={todayISODate()}
              disabled={isBusy || isRecording}
              onChange={(e) => setSessionDate(e.target.value || todayISODate())}
            />
          </div>
        </div>

        <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="mt-px size-3 shrink-0" />
          Áudios e relatórios são enviados a provedores de IA para transcrição e análise, sem nome
          ou contato do paciente. Revise sempre o conteúdo gerado.
        </p>
      </div>

      <SessionReportDialog
        report={openReportId && openReport?.id === openReportId ? openReport : null}
        customerId={customerId}
        onOpenChange={(open) => !open && setOpenReportId(null)}
      />
    </Card>
  );
}

function ChatBubble({
  message,
  onOpenReport,
}: {
  message: PatientAiMessage;
  onOpenReport: (reportId: string) => void;
}) {
  const isUser = message.role === "user";
  const time = format(parseISO(message.created_at), "dd/MM HH:mm");

  if (message.kind === "audio") {
    return (
      <div className="ml-auto max-w-[85%] space-y-1 rounded-lg bg-primary/10 px-3 py-2 text-sm">
        <p className="flex items-center gap-1.5 text-xs font-medium text-primary">
          <FileAudio className="size-3.5" />
          Áudio da sessão · {time}
        </p>
        <details>
          <summary className="cursor-pointer text-xs text-muted-foreground">Ver transcrição</summary>
          <p className="mt-1 whitespace-pre-wrap text-foreground">{message.content}</p>
        </details>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "max-w-[85%] space-y-1 rounded-lg px-3 py-2 text-sm",
        isUser
          ? "ml-auto bg-primary text-primary-foreground"
          : "mr-auto bg-muted text-foreground",
      )}
    >
      <p className="whitespace-pre-wrap">{message.content}</p>
      <div className="flex items-center justify-between gap-3">
        <span className={cn("text-[10px]", isUser ? "text-primary-foreground/70" : "text-muted-foreground")}>
          {time}
        </span>
        {!isUser && message.report_id && (
          <Button
            variant="link"
            size="xs"
            className="h-auto p-0"
            onClick={() => onOpenReport(message.report_id as string)}
          >
            Revisar relatório
          </Button>
        )}
      </div>
    </div>
  );
}

function PendingBubble({ side, label }: { side: "user" | "assistant"; label: string }) {
  return (
    <div
      className={cn(
        "flex max-w-[85%] items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground",
        side === "user" ? "ml-auto bg-primary/10" : "mr-auto bg-muted",
      )}
    >
      <Loader2 className="size-3.5 animate-spin" />
      {label}
    </div>
  );
}

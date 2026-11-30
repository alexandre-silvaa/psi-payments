import { useEffect, useRef, useState } from "react";

const PREFERRED_MIME_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];

function pickMimeType() {
  if (typeof MediaRecorder === "undefined") return null;
  return PREFERRED_MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

type RecorderStatus = "idle" | "recording" | "unsupported";

/** Gravação de áudio no navegador via MediaRecorder. */
export function useAudioRecorder() {
  const [status, setStatus] = useState<RecorderStatus>(() =>
    pickMimeType() === null ? "unsupported" : "idle",
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const resolveRef = useRef<((blob: Blob | null) => void) | null>(null);

  const releaseResources = () => {
    clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
  };

  // Libera o microfone se o componente desmontar durante a gravação.
  useEffect(() => releaseResources, []);

  /** Pede permissão do microfone e inicia a gravação. Lança erro se negado. */
  const start = async () => {
    const mimeType = pickMimeType();
    if (mimeType === null) throw new Error("Gravação de áudio não suportada neste navegador.");

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks: Blob[] = [];

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      const blob = chunks.length
        ? new Blob(chunks, { type: recorder.mimeType || mimeType || "audio/webm" })
        : null;
      releaseResources();
      setStatus("idle");
      resolveRef.current?.(blob);
      resolveRef.current = null;
    };

    streamRef.current = stream;
    recorderRef.current = recorder;
    recorder.start(1000);
    setElapsedSeconds(0);
    setStatus("recording");
    timerRef.current = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
  };

  /** Encerra a gravação e devolve o áudio (ou null se vazio). */
  const stop = () =>
    new Promise<Blob | null>((resolve) => {
      const recorder = recorderRef.current;
      if (!recorder || recorder.state === "inactive") {
        resolve(null);
        return;
      }
      resolveRef.current = resolve;
      recorder.stop();
    });

  /** Descarta a gravação em andamento. */
  const cancel = () => {
    resolveRef.current = null;
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = () => {
        releaseResources();
        setStatus("idle");
      };
      recorder.stop();
    }
  };

  return { status, elapsedSeconds, start, stop, cancel };
}

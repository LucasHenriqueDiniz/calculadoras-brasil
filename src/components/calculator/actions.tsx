import { useState } from "react";
import { Check, Copy, Link2, Printer, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

const DONE_MS = 1800;

/** Copies a text, and says so on the key for a moment. A refused clipboard changes nothing. */
function useCopy(onCopied?: () => void) {
  const [isDone, setIsDone] = useState(false);
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setIsDone(true);
    setTimeout(() => setIsDone(false), DONE_MS);
    onCopied?.();
  }
  return { isDone, copy };
}

export function CopyResultButton({ text, onCopied }: { text: string; onCopied?: () => void }) {
  const { isDone, copy } = useCopy(onCopied);
  return (
    <Button
      type="button"
      variant={isDone ? "secondary" : "default"}
      size="sm"
      onClick={() => copy(text)}
    >
      {isDone ? <Check aria-hidden /> : <Copy aria-hidden />}
      {isDone ? "Copiado" : "Copiar resultado"}
    </Button>
  );
}

export function ShareResultButton({ title, text }: { title: string; text: string }) {
  const { isDone, copy } = useCopy();
  return (
    <Button
      type="button"
      variant={isDone ? "secondary" : "outline"}
      size="sm"
      aria-label={`Copiar link de compartilhamento de ${title}`}
      onClick={() => copy(`${text} ${window.location.href}`.trim())}
    >
      {isDone ? <Check aria-hidden /> : <Link2 aria-hidden />}
      {isDone ? "Link copiado" : "Copiar link"}
    </Button>
  );
}

/** Prints the tape alone: src/device.css hides the rest of the page while the attribute is set. */
export function PrintResultButton() {
  function print() {
    const root = document.documentElement;
    root.dataset.print = "tape";
    window.addEventListener("afterprint", () => delete root.dataset.print, { once: true });
    window.print();
  }
  return (
    <Button type="button" variant="outline" size="sm" onClick={print}>
      <Printer aria-hidden />
      Imprimir
    </Button>
  );
}

export function ResetButton({ onReset }: { onReset: () => void }) {
  return (
    <Button type="button" variant="ghost" size="sm" className="-ml-3.5" onClick={onReset}>
      <RotateCcw aria-hidden /> Restaurar valores padrão
    </Button>
  );
}

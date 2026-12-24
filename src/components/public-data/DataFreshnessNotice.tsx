import { AlertCircle, CheckCircle2, Clock, Pencil } from "lucide-react";
import type { DataFreshness } from "@/lib/public-data/types";

const CONFIG: Record<
  DataFreshness,
  { message: string; className: string; Icon: typeof CheckCircle2; role?: "status" }
> = {
  fresh: {
    message: "Sugestão baseada no cache mais recente disponível.",
    className: "text-primary",
    Icon: CheckCircle2,
  },
  stale: {
    message: "Os dados podem estar desatualizados; confira o valor real antes de decidir.",
    className: "text-warning",
    Icon: Clock,
  },
  unavailable: {
    message: "Fonte pública indisponível agora. Preencha manualmente.",
    className: "text-destructive",
    Icon: AlertCircle,
    role: "status",
  },
  manual: {
    message: "Você está usando um valor editado manualmente.",
    className: "",
    Icon: Pencil,
  },
};

export function DataFreshnessNotice({ state }: { state: DataFreshness }) {
  const { message, className, Icon, role } = CONFIG[state];
  return (
    <p className={`field-note font-medium ${className}`} role={role}>
      <Icon aria-hidden />
      <span>{message}</span>
    </p>
  );
}

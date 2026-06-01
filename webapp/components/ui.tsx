import type { ReactNode } from "react";
import type { Gravidade, AcaoStatus } from "@/lib/types";

export function SectionHeading({
  index, eyebrow, title, description, right,
}: {
  index?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
      <div className="max-w-2xl">
        <div className="flex items-center gap-2">
          {index && <span className="font-mono text-[12px] font-semibold text-clay">{index}</span>}
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        </div>
        <h2 className="mt-1 font-display text-2xl font-semibold leading-tight text-ink sm:text-[28px]">
          {title}
        </h2>
        {description && <p className="mt-1.5 text-[14px] leading-relaxed text-ink-soft">{description}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

const GRAV: Record<Gravidade, { label: string; cls: string; dot: string }> = {
  alta:  { label: "Alta",  cls: "border-clay/30 bg-clay/10 text-clay-deep",     dot: "bg-clay" },
  media: { label: "Média", cls: "border-ochre/40 bg-ochre/10 text-ochre-deep",  dot: "bg-ochre" },
  baixa: { label: "Baixa", cls: "border-forest/30 bg-forest/10 text-forest-deep", dot: "bg-forest" },
};

export function GravidadeBadge({ nivel }: { nivel: Gravidade }) {
  const g = GRAV[nivel];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${g.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${g.dot}`} />
      {g.label}
    </span>
  );
}

const STATUS: Record<AcaoStatus, { label: string; cls: string }> = {
  pendente:     { label: "Pendente",     cls: "border-ink-faint/30 bg-paper-dark/60 text-ink-soft" },
  em_andamento: { label: "Em andamento", cls: "border-ochre/40 bg-ochre/10 text-ochre-deep" },
  resolvido:    { label: "Resolvido",    cls: "border-forest/30 bg-forest/10 text-forest-deep" },
};

export function StatusBadge({ status }: { status: AcaoStatus }) {
  const s = STATUS[status];
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${s.cls}`}>
      {s.label}
    </span>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`card rounded-2xl shadow-soft ${className}`}>{children}</div>;
}

/** Selo de procedência do dado: oficial (verificável) ou ilustrativo (piloto). */
export function DataTag({ tipo, texto }: { tipo: "oficial" | "ilustrativo"; texto?: string }) {
  const oficial = tipo === "oficial";
  return (
    <span
      title={oficial ? "Dado real e verificável (fonte citada)" : "Registro ilustrativo do piloto — o sistema coletaria estes dados em uso real"}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
        oficial ? "border-forest/40 bg-forest/10 text-forest-deep" : "border-ochre/50 bg-ochre/10 text-ochre-deep"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${oficial ? "bg-forest" : "bg-ochre"}`} />
      {texto ?? (oficial ? "Dado oficial · IBGE" : "Ilustrativo · piloto")}
    </span>
  );
}

export function brl(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

export function dataBR(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

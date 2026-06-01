import { TriangleAlert, ListChecks, Sprout, Flag } from "lucide-react";
import { SectionHeading, Card, DataTag, dataBR } from "@/components/ui";
import { TIMELINE } from "@/lib/data";
import type { EventoTimeline } from "@/lib/types";

const META: Record<EventoTimeline["tipo"], { label: string; cor: string; bg: string; icon: typeof Flag }> = {
  ocorrencia: { label: "Ocorrência", cor: "#BC4A2E", bg: "rgba(188,74,46,0.12)", icon: TriangleAlert },
  acao: { label: "Ação", cor: "#C2882B", bg: "rgba(194,136,43,0.14)", icon: ListChecks },
  melhoria: { label: "Melhoria", cor: "#3E5C42", bg: "rgba(62,92,66,0.14)", icon: Sprout },
  marco: { label: "Marco", cor: "#2A2018", bg: "rgba(42,32,24,0.10)", icon: Flag },
};

export default function LinhaDoTempoPage() {
  const eventos = [...TIMELINE].sort((a, b) => +new Date(b.data) - +new Date(a.data));

  return (
    <div className="space-y-6">
      <SectionHeading index="i" eyebrow="Memória do território" title="Linha do tempo"
        description="Marcos históricos e legais reais de Alagoas e do Quilombo dos Palmares, combinados a registros operacionais do piloto." />

      {/* Legenda */}
      <div className="flex flex-wrap gap-4">
        {Object.values(META).map((m) => (
          <span key={m.label} className="inline-flex items-center gap-2 text-[12.5px] text-ink-soft">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: m.cor }} /> {m.label}
          </span>
        ))}
      </div>

      {/* Timeline */}
      <div className="relative pl-2">
        <div className="absolute bottom-2 left-[22px] top-2 w-px bg-line" />
        <div className="space-y-5">
          {eventos.map((e) => {
            const m = META[e.tipo];
            const Icon = m.icon;
            return (
              <div key={e.id} className="relative flex gap-5">
                <div className="z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-paper" style={{ color: m.cor }}>
                  <span className="absolute inset-0 rounded-full" style={{ background: m.bg }} />
                  <Icon className="relative h-5 w-5" />
                </div>
                <Card className="flex-1 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide" style={{ background: m.bg, color: m.cor }}>{m.label}</span>
                    <div className="flex items-center gap-2">
                      <DataTag tipo={e.procedencia} texto={e.procedencia === "oficial" ? "Histórico real" : "Piloto"} />
                      <span className="font-mono text-[11px] text-ink-faint">{dataBR(e.data)}</span>
                    </div>
                  </div>
                  <h3 className="mt-2 font-display text-[17px] font-semibold leading-snug text-ink">{e.titulo}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{e.descricao}</p>
                </Card>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

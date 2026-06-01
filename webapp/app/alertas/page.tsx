import { Siren, Check, ListPlus, BellRing, Info } from "lucide-react";
import { SectionHeading, GravidadeBadge, Card, DataTag, dataBR } from "@/components/ui";
import { ALERTAS } from "@/lib/data";

export default function AlertasPage() {
  const lista = [...ALERTAS].sort((a, b) => b.prioridade - a.prioridade);
  const abertos = ALERTAS.filter((a) => a.status === "aberto").length;

  return (
    <div className="space-y-6">
      <SectionHeading index="f" eyebrow="Alertas inteligentes · piloto Muquém" title="Priorização automática"
        description="Um motor de regras observa frequência, gravidade e concentração das ocorrências e ordena o que é mais urgente."
        right={<DataTag tipo="ilustrativo" texto="Piloto" />} />

      {/* Resumo + explicação */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-clay/12 text-clay"><BellRing className="h-6 w-6" /></div>
          <div>
            <div className="stat-num text-3xl font-semibold text-ink">{abertos}</div>
            <div className="text-[12.5px] text-ink-soft">alertas em aberto</div>
          </div>
        </Card>
        <Card className="flex items-start gap-3 p-5 md:col-span-2">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-ochre-deep" />
          <p className="text-[13px] leading-relaxed text-ink-soft">
            <span className="font-semibold text-ink">Como funciona:</span> regras explícitas e auditáveis avaliam janelas
            espaço-temporais — ex.: <em>“≥ 5 ocorrências de água, gravidade ≥ média, em 1&nbsp;km e 7 dias”</em>. A
            <strong className="text-clay-deep"> prioridade</strong> combina score da região × severidade × população afetada.
          </p>
        </Card>
      </div>

      {/* Lista */}
      <div className="space-y-4">
        {lista.map((a) => (
          <Card key={a.id} className="p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                style={{ background: a.severidade === "alta" ? "rgba(188,74,46,0.12)" : "rgba(194,136,43,0.14)", color: a.severidade === "alta" ? "#BC4A2E" : "#C2882B" }}>
                <Siren className="h-5 w-5" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <GravidadeBadge nivel={a.severidade} />
                  {a.status === "reconhecido" && (
                    <span className="rounded-md border border-line bg-paper-dark/60 px-2 py-0.5 text-[10.5px] font-bold text-ink-soft">Reconhecido</span>
                  )}
                  <span className="font-mono text-[10.5px] text-ink-faint">local: {a.setor} · {dataBR(a.data)}</span>
                </div>
                <h3 className="mt-2 font-display text-[18px] font-semibold leading-snug text-ink">{a.titulo}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{a.descricao}</p>

                {/* Prioridade */}
                <div className="mt-3 flex items-center gap-3">
                  <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-faint">Prioridade</span>
                  <div className="h-2 w-40 overflow-hidden rounded-full bg-paper-dark">
                    <div className="h-full rounded-full bg-clay" style={{ width: `${a.prioridade}%` }} />
                  </div>
                  <span className="stat-num text-[13px] font-semibold text-clay-deep">{a.prioridade}/100</span>
                </div>
              </div>

              <div className="flex shrink-0 gap-2 sm:flex-col">
                <button className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-[12.5px] font-semibold text-paper hover:bg-clay-deep">
                  <ListPlus className="h-4 w-4" /> Criar ação
                </button>
                <button className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-line bg-paper/60 px-3 py-2 text-[12.5px] font-semibold text-ink-soft hover:bg-paper-dark/60">
                  <Check className="h-4 w-4" /> Reconhecer
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

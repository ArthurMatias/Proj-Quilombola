import { Plane, MapPin, Briefcase, TrendingDown, Lightbulb } from "lucide-react";
import MapBox from "@/components/MapBox";
import { MotivosMigracaoChart } from "@/components/Charts";
import { SectionHeading, Card, DataTag, dataBR } from "@/components/ui";
import { MIGRACOES, FLUXO_MIGRACAO } from "@/lib/data";

const MOTIVO_LABEL: Record<string, string> = {
  trabalho: "Trabalho", estudo: "Estudo", saude: "Saúde",
  infraestrutura: "Infraestrutura", familia: "Família", outro: "Outro",
};

export default function MigracaoPage() {
  const maxVol = Math.max(...FLUXO_MIGRACAO.map((f) => f.volume));
  const stats = [
    { icon: Plane, t: "Saídas registradas", v: String(MIGRACOES.length), s: "últimos 6 meses", c: "#BC4A2E" },
    { icon: MapPin, t: "Principal destino", v: FLUXO_MIGRACAO[0].destino, s: `${FLUXO_MIGRACAO[0].volume} pessoas`, c: "#8E3320" },
    { icon: Briefcase, t: "Motivo predominante", v: "Trabalho", s: "seguido de estudo", c: "#C2882B" },
    { icon: TrendingDown, t: "Saldo migratório", v: "−13", s: "comunidade esvaziando", c: "#8E3320" },
  ];

  return (
    <div className="space-y-7">
      <SectionHeading index="h" eyebrow="Mobilidade populacional · piloto Muquém" title="Monitoramento de migração"
        description="Para onde vão os moradores, por quê — e como a evasão se conecta às deficiências do território. Registros ilustrativos do piloto."
        right={<DataTag tipo="ilustrativo" texto="Piloto" />} />

      {/* Indicadores */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.t} className="p-4">
            <s.icon className="h-5 w-5" style={{ color: s.c }} />
            <div className="stat-num mt-2 text-2xl font-semibold text-ink">{s.v}</div>
            <div className="mt-0.5 text-[12.5px] font-semibold text-ink-soft">{s.t}</div>
            <div className="font-mono text-[10.5px] text-ink-faint">{s.s}</div>
          </Card>
        ))}
      </div>

      {/* Mapa de fluxo + motivos */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-2 eyebrow">Fluxo migratório · origem → destino</div>
          <MapBox mode="migracao" height="420px" />
        </div>
        <Card className="p-5">
          <div className="eyebrow mb-1">Motivos da saída</div>
          <h3 className="mb-2 font-display text-lg font-semibold text-ink">Por que saem</h3>
          <MotivosMigracaoChart />
        </Card>
      </div>

      {/* Top destinos */}
      <Card className="p-5">
        <div className="eyebrow mb-4">Principais destinos</div>
        <div className="space-y-3.5">
          {FLUXO_MIGRACAO.map((f) => (
            <div key={f.destino} className="flex items-center gap-4">
              <div className="w-40 shrink-0 truncate text-[14px] font-semibold text-ink">
                {f.destino}<span className="ml-1 font-mono text-[11px] text-ink-faint">{f.uf}</span>
              </div>
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-paper-dark">
                <div className="h-full rounded-full bg-clay" style={{ width: `${(f.volume / maxVol) * 100}%` }} />
              </div>
              <div className="stat-num w-8 shrink-0 text-right text-[14px] font-semibold text-clay-deep">{f.volume}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Insight: correlação */}
      <Card className="flex gap-4 border-clay/30 bg-clay/[0.06] p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-clay/15 text-clay">
          <Lightbulb className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold text-ink">Migração × infraestrutura</h3>
          <p className="mt-1 text-[13.5px] leading-relaxed text-ink-soft">
            As saídas se concentram entre jovens, por <strong className="text-clay-deep">trabalho e estudo</strong>, sobretudo
            rumo a Maceió e Arapiraca. Onde a carência de água e saneamento é maior, a evasão tende a crescer — coerente com o
            dado oficial de que <strong className="text-ink">98% dos quilombolas de AL vivem fora de territórios titulados</strong>.
            Investir em infraestrutura <strong className="text-ink">retém população</strong> e protege o território: o principal
            argumento de incidência junto ao poder público.
          </p>
        </div>
      </Card>

      {/* Registros */}
      <div>
        <div className="eyebrow mb-3">Registros de saída</div>
        <Card className="divide-y divide-line overflow-hidden">
          {MIGRACOES.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-3.5 text-[13px] hover:bg-paper-dark/30">
              <span className="min-w-[180px] flex-1 font-semibold text-ink">{m.pessoa}</span>
              <span className="text-ink-soft">→ {m.destinoNome}/{m.destinoUf}</span>
              <span className="rounded-md bg-paper-dark px-2 py-0.5 font-mono text-[11px] text-ink-soft">{MOTIVO_LABEL[m.motivo]}</span>
              <span className="font-mono text-[10.5px] text-ink-faint">setor {m.setorOrigem} · {dataBR(m.data)}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

import { ArrowRight, Link2, Building2, User, CalendarClock, CircleCheckBig } from "lucide-react";
import { SectionHeading, StatusBadge, Card, DataTag, dataBR } from "@/components/ui";
import { ACOES } from "@/lib/data";
import type { Acao, AcaoStatus } from "@/lib/types";

const COLUNAS: { status: AcaoStatus; titulo: string; cor: string }[] = [
  { status: "pendente", titulo: "Pendente", cor: "#8A7E6E" },
  { status: "em_andamento", titulo: "Em andamento", cor: "#C2882B" },
  { status: "resolvido", titulo: "Resolvido", cor: "#3E5C42" },
];

const TIPO_LABEL: Record<Acao["tipo"], string> = {
  solicitacao_servico: "Solicitação de serviço",
  obra: "Obra / melhoria",
  mutirao: "Mutirão comunitário",
  encaminhamento: "Encaminhamento",
};

function AcaoCard({ a }: { a: Acao }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-2">
        <StatusBadge status={a.status} />
        <span className="font-mono text-[10px] uppercase tracking-wide text-ink-faint">{TIPO_LABEL[a.tipo]}</span>
      </div>
      <h4 className="mt-2.5 font-display text-[16px] font-semibold leading-snug text-ink">{a.titulo}</h4>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">{a.descricao}</p>

      {/* Problema -> ocorrências relacionadas */}
      <div className="mt-3">
        <div className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wide text-ink-faint">
          <Link2 className="h-3 w-3" /> Problemas vinculados
        </div>
        <div className="flex flex-wrap gap-1.5">
          {a.ocorrenciasRel.map((p) => (
            <span key={p} className="rounded-md border border-clay/25 bg-clay/5 px-1.5 py-0.5 font-mono text-[10.5px] text-clay-deep">{p}</span>
          ))}
        </div>
      </div>

      {/* Resultado */}
      {a.resultado && (
        <div className="mt-3 flex gap-2 rounded-lg border border-forest/30 bg-forest/5 p-2.5">
          <CircleCheckBig className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
          <p className="text-[12px] leading-snug text-forest-deep"><span className="font-bold">Resultado: </span>{a.resultado}</p>
        </div>
      )}

      {/* Meta */}
      <div className="mt-3 space-y-1 border-t border-line pt-3 font-mono text-[10.5px] text-ink-faint">
        <div className="flex items-center gap-1.5"><Building2 className="h-3 w-3" /> {a.orgao}</div>
        <div className="flex items-center gap-1.5"><User className="h-3 w-3" /> {a.responsavel}</div>
        <div className="flex items-center gap-1.5">
          <CalendarClock className="h-3 w-3" />
          {a.dataConclusao ? `concluída em ${dataBR(a.dataConclusao)}` : a.dataPrevista ? `prazo ${dataBR(a.dataPrevista)}` : `iniciada ${dataBR(a.dataInicio)}`}
        </div>
      </div>
    </Card>
  );
}

export default function AcoesPage() {
  return (
    <div className="space-y-6">
      <SectionHeading index="c" eyebrow="Gestão de ações & intervenções · piloto Muquém" title="Problema → Ação → Resultado"
        description="Cada ação responde a uma ou mais ocorrências e caminha por três estados até o desfecho."
        right={<DataTag tipo="ilustrativo" texto="Registros do piloto" />} />

      {/* Fluxo explicativo */}
      <Card className="flex flex-wrap items-center justify-center gap-3 p-4 text-[13px] font-semibold sm:gap-5">
        <span className="rounded-lg bg-clay/10 px-3 py-1.5 text-clay-deep">Problema registrado</span>
        <ArrowRight className="h-4 w-4 text-ink-faint" />
        <span className="rounded-lg bg-ochre/10 px-3 py-1.5 text-ochre-deep">Ação / intervenção</span>
        <ArrowRight className="h-4 w-4 text-ink-faint" />
        <span className="rounded-lg bg-forest/10 px-3 py-1.5 text-forest-deep">Resultado acompanhado</span>
      </Card>

      {/* Kanban */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {COLUNAS.map((col) => {
          const itens = ACOES.filter((a) => a.status === col.status);
          return (
            <div key={col.status}>
              <div className="mb-3 flex items-center justify-between border-b-2 pb-2" style={{ borderColor: col.cor }}>
                <h3 className="flex items-center gap-2 font-display text-[17px] font-semibold text-ink">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: col.cor }} />
                  {col.titulo}
                </h3>
                <span className="stat-num rounded-md bg-paper-dark px-2 py-0.5 text-[12px] font-semibold text-ink-soft">{itens.length}</span>
              </div>
              <div className="space-y-4">
                {itens.map((a) => <AcaoCard key={a.id} a={a} />)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

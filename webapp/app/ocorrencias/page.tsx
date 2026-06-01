"use client";

import { useState } from "react";
import { Droplet, Trash2, Waves, HeartPulse, Zap, Route as RouteIcon, Plus, CircleCheck, Clock } from "lucide-react";
import { SectionHeading, GravidadeBadge, Card, DataTag, dataBR } from "@/components/ui";
import { OCORRENCIAS } from "@/lib/data";
import type { Gravidade } from "@/lib/types";

const CAT = {
  agua: { label: "Água", icon: Droplet },
  lixo: { label: "Lixo", icon: Trash2 },
  saneamento: { label: "Saneamento", icon: Waves },
  saude: { label: "Saúde", icon: HeartPulse },
  energia: { label: "Energia", icon: Zap },
  mobilidade: { label: "Mobilidade", icon: RouteIcon },
} as const;

export default function OcorrenciasPage() {
  const [cat, setCat] = useState<string>("todas");
  const [grav, setGrav] = useState<string>("todas");

  const lista = OCORRENCIAS.filter(
    (o) => (cat === "todas" || o.categoria === cat) && (grav === "todas" || o.gravidade === grav)
  ).sort((a, b) => +new Date(b.data) - +new Date(a.data));

  const cont = {
    alta: OCORRENCIAS.filter((o) => o.gravidade === "alta").length,
    media: OCORRENCIAS.filter((o) => o.gravidade === "media").length,
    baixa: OCORRENCIAS.filter((o) => o.gravidade === "baixa").length,
  };

  return (
    <div className="space-y-6">
      <SectionHeading index="b" eyebrow="Monitoramento de problemas · piloto Muquém" title="Ocorrências"
        description="Problemas registrados em campo, georreferenciados, com gravidade e frequência. Registros ilustrativos do piloto."
        right={<div className="flex items-center gap-2"><DataTag tipo="ilustrativo" texto="Piloto" /><button className="inline-flex items-center gap-1.5 rounded-lg bg-clay px-3.5 py-2 text-[13px] font-semibold text-paper hover:bg-clay-deep"><Plus className="h-4 w-4" /> Registrar</button></div>} />

      {/* Resumo */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { k: "alta", t: "Gravidade alta", n: cont.alta, c: "#BC4A2E" },
          { k: "media", t: "Gravidade média", n: cont.media, c: "#C2882B" },
          { k: "baixa", t: "Gravidade baixa", n: cont.baixa, c: "#3E5C42" },
        ].map((s) => (
          <Card key={s.k} className="p-4">
            <div className="stat-num text-3xl font-semibold" style={{ color: s.c }}>{s.n}</div>
            <div className="mt-1 text-[12.5px] text-ink-soft">{s.t}</div>
          </Card>
        ))}
      </div>

      {/* Filtros */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-semibold text-ink-faint">Categoria</span>
          <Chip ativo={cat === "todas"} onClick={() => setCat("todas")}>Todas</Chip>
          {Object.entries(CAT).map(([k, v]) => (
            <Chip key={k} ativo={cat === k} onClick={() => setCat(k)}>
              <v.icon className="h-3.5 w-3.5" /> {v.label}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-semibold text-ink-faint">Gravidade</span>
          {(["todas", "alta", "media", "baixa"] as const).map((g) => (
            <Chip key={g} ativo={grav === g} onClick={() => setGrav(g)}>
              {g === "todas" ? "Todas" : g[0].toUpperCase() + g.slice(1)}
            </Chip>
          ))}
        </div>
      </div>

      {/* Lista */}
      <Card className="divide-y divide-line overflow-hidden">
        {lista.map((o) => {
          const cor = o.gravidade === "alta" ? "#BC4A2E" : o.gravidade === "media" ? "#C2882B" : "#3E5C42";
          const Icon = CAT[o.categoria].icon;
          return (
            <div key={o.id} className="flex items-start gap-4 p-4 transition-colors hover:bg-paper-dark/30">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ background: `${cor}1A`, color: cor }}>
                <Icon className="h-[18px] w-[18px]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[14.5px] font-semibold text-ink">{o.tipo}</span>
                  <GravidadeBadge nivel={o.gravidade as Gravidade} />
                  {o.status === "pendente" ? (
                    <span className="inline-flex items-center gap-1 rounded-md border border-ochre/40 bg-ochre/10 px-1.5 py-0.5 text-[10.5px] font-bold text-ochre-deep"><Clock className="h-3 w-3" /> Aguarda validação</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-md border border-forest/30 bg-forest/10 px-1.5 py-0.5 text-[10.5px] font-bold text-forest-deep"><CircleCheck className="h-3 w-3" /> Validada</span>
                  )}
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{o.descricao}</p>
                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10.5px] text-ink-faint">
                  <span>{o.protocolo}</span>
                  <span>local: {o.setor}</span>
                  <span>freq.: {o.frequencia}</span>
                  <span>{dataBR(o.data)}</span>
                </div>
              </div>
            </div>
          );
        })}
        {lista.length === 0 && <div className="p-8 text-center text-[14px] text-ink-faint">Nenhuma ocorrência com esses filtros.</div>}
      </Card>
    </div>
  );
}

function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12.5px] font-semibold transition-colors ${
        ativo ? "border-clay bg-clay text-paper" : "border-line bg-paper/60 text-ink-soft hover:bg-paper-dark/60"}`}>
      {children}
    </button>
  );
}

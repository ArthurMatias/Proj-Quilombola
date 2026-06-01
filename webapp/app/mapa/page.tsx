"use client";

import { useState } from "react";
import { Layers, Flame, Megaphone, Home, MapPin } from "lucide-react";
import MapBox from "@/components/MapBox";
import type { MapLayers } from "@/components/MapView";
import { SectionHeading, Card, DataTag } from "@/components/ui";

const CHIPS: { chave: keyof MapLayers; rotulo: string; icon: typeof Layers; cor: string; real: boolean }[] = [
  { chave: "score", rotulo: "Municípios · Censo 2022", icon: MapPin, cor: "#BC4A2E", real: true },
  { chave: "ocorrencias", rotulo: "Ocorrências · piloto", icon: Megaphone, cor: "#8E3320", real: false },
  { chave: "heatmap", rotulo: "Heatmap · piloto", icon: Flame, cor: "#C2882B", real: false },
  { chave: "familias", rotulo: "Famílias · piloto", icon: Home, cor: "#3E5C42", real: false },
];

export default function MapaPage() {
  const [layers, setLayers] = useState<MapLayers>({ score: true, heatmap: false, ocorrencias: false, familias: false });
  const toggle = (k: keyof MapLayers) => setLayers((s) => ({ ...s, [k]: !s[k] }));

  return (
    <div className="space-y-6">
      <SectionHeading index="g" eyebrow="Sistema geográfico · Alagoas" title="Mapa do território — Alagoas"
        description="Municípios de Alagoas com população quilombola (Censo 2022) sobre a malha do IBGE. As camadas do piloto (ocorrências, famílias, heatmap) são ilustrativas, sobre o Quilombo Muquém em União dos Palmares."
        right={<DataTag tipo="oficial" texto="Municípios: Censo 2022" />} />

      {/* Alternar camadas */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink-soft">
          <Layers className="h-4 w-4" /> Camadas:
        </span>
        {CHIPS.map((c) => {
          const ativo = !!layers[c.chave];
          const Icon = c.icon;
          return (
            <button key={c.chave} onClick={() => toggle(c.chave)}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
                ativo ? "border-transparent text-paper" : "border-line bg-paper/60 text-ink-soft hover:bg-paper-dark/60"}`}
              style={ativo ? { background: c.cor } : undefined}>
              <Icon className="h-3.5 w-3.5" />
              {c.rotulo}
              <span className={`ml-0.5 rounded px-1 py-px text-[8.5px] font-bold uppercase tracking-wide ${
                ativo ? "bg-paper/25 text-paper" : c.real ? "bg-forest/15 text-forest-deep" : "bg-ochre/15 text-ochre-deep"}`}>
                {c.real ? "real" : "piloto"}
              </span>
            </button>
          );
        })}
      </div>

      <MapBox height="min(64vh, 620px)" layers={layers} />

      {/* Legenda */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="eyebrow">Concentração quilombola</div>
            <DataTag tipo="oficial" texto="Censo 2022" />
          </div>
          <div className="space-y-2 text-[13px]">
            {[
              { c: "#8E3320", t: "≥ 20% da população do município" },
              { c: "#BC4A2E", t: "10% a 20%" },
              { c: "#C2882B", t: "1% a 10%" },
              { c: "#6B8A6E", t: "menos de 1%" },
            ].map((l) => (
              <div key={l.t} className="flex items-center gap-2.5">
                <span className="h-3.5 w-3.5 rounded-full" style={{ background: l.c }} />
                <span className="text-ink-soft">{l.t}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-4">
          <div className="eyebrow mb-3">Tamanho do círculo</div>
          <div className="space-y-2.5 text-[13px] text-ink-soft">
            <div className="flex items-center gap-2.5">
              <span className="h-5 w-5 rounded-full bg-clay/40 ring-2 ring-clay" />
              <span>∝ nº de quilombolas (Censo 2022)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="h-4 w-4 rounded-full border-2 border-dashed border-clay" />
              <span>município de alta proporção, sem nº absoluto divulgado</span>
            </div>
            <p className="pt-1 text-[12px] text-ink-faint">Ex.: Penedo (5.280) é o maior círculo; Palestina (31,7%) aparece como anel.</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="eyebrow">Camadas do piloto</div>
            <DataTag tipo="ilustrativo" texto="Muquém" />
          </div>
          <div className="space-y-2 text-[13px]">
            {[
              { c: "#BC4A2E", t: "Ocorrência grave" },
              { c: "#C2882B", t: "Ocorrência média / carro-pipa" },
              { c: "#3E5C42", t: "Baixa / acesso à água ok" },
              { c: "#8E3320", t: "Família sem acesso à água" },
            ].map((l) => (
              <div key={l.t} className="flex items-center gap-2.5">
                <span className="h-3.5 w-3.5 rounded-full" style={{ background: l.c }} />
                <span className="text-ink-soft">{l.t}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

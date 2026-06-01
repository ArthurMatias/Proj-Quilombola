import { Plus, Zap, Wifi, WifiOff, Users } from "lucide-react";
import { SectionHeading, Card, DataTag, brl } from "@/components/ui";
import { FAMILIAS, COMUNIDADE } from "@/lib/data";
import type { Familia } from "@/lib/types";

const AGUA: Record<Familia["acessoAgua"], { label: string; cls: string }> = {
  rede:       { label: "Rede",        cls: "bg-forest/10 text-forest-deep" },
  poco:       { label: "Poço",        cls: "bg-forest/10 text-forest-deep" },
  cisterna:   { label: "Cisterna",    cls: "bg-ochre/10 text-ochre-deep" },
  carro_pipa: { label: "Carro-pipa",  cls: "bg-ochre/10 text-ochre-deep" },
  sem_acesso: { label: "Sem acesso",  cls: "bg-clay/10 text-clay-deep" },
};
const SANE: Record<Familia["saneamento"], { label: string; cls: string }> = {
  rede:             { label: "Rede",          cls: "bg-forest/10 text-forest-deep" },
  fossa_septica:    { label: "Fossa séptica", cls: "bg-forest/10 text-forest-deep" },
  fossa_rudimentar: { label: "Fossa rudim.",  cls: "bg-ochre/10 text-ochre-deep" },
  sem_solucao:      { label: "Sem solução",   cls: "bg-clay/10 text-clay-deep" },
};

export default function FamiliasPage() {
  const rendaMedia = Math.round(FAMILIAS.reduce((s, f) => s + f.rendaMensal, 0) / FAMILIAS.length);

  return (
    <div className="space-y-6">
      <SectionHeading index="a" eyebrow="Diagnóstico social · piloto Quilombo Muquém" title="Cadastro de famílias"
        description="Núcleo do diagnóstico: composição, renda, escolaridade, emprego e acesso a serviços. Registros ilustrativos do piloto em União dos Palmares."
        right={<div className="flex items-center gap-2"><DataTag tipo="ilustrativo" texto="Registros do piloto" /><button className="inline-flex items-center gap-1.5 rounded-lg bg-clay px-3.5 py-2 text-[13px] font-semibold text-paper hover:bg-clay-deep"><Plus className="h-4 w-4" /> Nova família</button></div>} />

      {/* Resumo */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4"><div className="stat-num text-3xl font-semibold text-clay">{COMUNIDADE.pilotoFamilias}</div><div className="mt-1 text-[12.5px] text-ink-soft">famílias no piloto</div></Card>
        <Card className="p-4"><div className="stat-num text-3xl font-semibold text-ink">≈{COMUNIDADE.pilotoMoradores}</div><div className="mt-1 text-[12.5px] text-ink-soft">moradores (Muquém)</div></Card>
        <Card className="p-4"><div className="stat-num text-3xl font-semibold text-ink">{brl(rendaMedia)}</div><div className="mt-1 text-[12.5px] text-ink-soft">renda média/família</div></Card>
      </div>

      {/* Tabela */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <span className="font-display text-[15px] font-semibold text-ink">Famílias (amostra)</span>
          <span className="font-mono text-[10.5px] text-ink-faint">{FAMILIAS.length} de {COMUNIDADE.pilotoFamilias} registros</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-line text-[10.5px] uppercase tracking-wide text-ink-faint">
                <th className="px-4 py-2.5 font-mono font-semibold">Código</th>
                <th className="px-4 py-2.5 font-mono font-semibold">Responsável</th>
                <th className="px-4 py-2.5 font-mono font-semibold">Setor</th>
                <th className="px-4 py-2.5 font-mono font-semibold">Membros</th>
                <th className="px-4 py-2.5 font-mono font-semibold">Renda</th>
                <th className="px-4 py-2.5 font-mono font-semibold">Água</th>
                <th className="px-4 py-2.5 font-mono font-semibold">Saneamento</th>
                <th className="px-4 py-2.5 font-mono font-semibold">Serviços</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {FAMILIAS.map((f) => (
                <tr key={f.id} className="transition-colors hover:bg-paper-dark/30">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[11.5px] text-ink-soft">{f.codigo}</td>
                  <td className="px-4 py-3 font-semibold text-ink">{f.responsavel}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[11.5px] text-ink-soft">{f.setor}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 text-ink-soft"><Users className="h-3.5 w-3.5 text-ink-faint" /> {f.numMembros}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 stat-num text-ink">{brl(f.rendaMensal)}</td>
                  <td className="px-4 py-3"><span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${AGUA[f.acessoAgua].cls}`}>{AGUA[f.acessoAgua].label}</span></td>
                  <td className="px-4 py-3"><span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${SANE[f.saneamento].cls}`}>{SANE[f.saneamento].label}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Zap className={`h-4 w-4 ${f.energia ? "text-forest" : "text-line-strong"}`} aria-label="energia" />
                      {f.internet ? <Wifi className="h-4 w-4 text-forest" aria-label="internet" /> : <WifiOff className="h-4 w-4 text-line-strong" aria-label="sem internet" />}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <p className="font-mono text-[10.5px] text-ink-faint">
        Dados sensíveis (nome completo, CPF, renda) são criptografados e exibidos conforme o perfil de acesso — ver estratégia LGPD na proposta.
      </p>
    </div>
  );
}

import Link from "next/link";
import { Info, ArrowRight, MapPin, ShieldCheck } from "lucide-react";
import MapBox from "@/components/MapBox";
import { SaneamentoComparacaoChart } from "@/components/Charts";
import { SectionHeading, GravidadeBadge, StatusBadge, Card, DataTag, dataBR } from "@/components/ui";
import { COMUNIDADE, DADOS_OFICIAIS, MUNICIPIOS, ALERTAS, ACOES } from "@/lib/data";

function concColor(p: number | null) {
  if (p === null) return "#8A7E6E";
  if (p >= 20) return "#8E3320";
  if (p >= 10) return "#BC4A2E";
  if (p >= 1) return "#C2882B";
  return "#6B8A6E";
}

export default function PainelPage() {
  const alertasTop = [...ALERTAS].sort((a, b) => b.prioridade - a.prioridade).slice(0, 3);
  const ranking = MUNICIPIOS.filter((m) => m.tipo === "absoluto" && m.quilombolas !== null)
    .sort((a, b) => (b.quilombolas ?? 0) - (a.quilombolas ?? 0));
  const maxQ = Math.max(...ranking.map((m) => m.quilombolas ?? 0));
  const acoesDestaque = ACOES.filter((a) => a.status !== "pendente").slice(0, 3);

  return (
    <div className="space-y-10">
      {/* Banner de procedência dos dados */}
      <Card className="flex flex-col gap-3 border-forest/25 bg-forest/[0.05] p-5 sm:flex-row sm:items-start">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest/12 text-forest-deep">
          <Info className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-[17px] font-semibold text-ink">Sobre os dados desta plataforma</h2>
            <DataTag tipo="oficial" />
            <DataTag tipo="ilustrativo" />
          </div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">
            Os números demográficos e de saneamento são <strong className="text-forest-deep">reais e verificáveis</strong> —
            Censo 2022 (IBGE) e Fundação Cultural Palmares / Iteral, com a <strong>fonte citada</strong> em cada cartão.
            Já os registros operacionais (famílias, ocorrências, ações, migração) são <strong className="text-ochre-deep">ilustrativos</strong>:
            mostram o que o sistema coletaria em uso real, num piloto no <strong>Quilombo Muquém</strong> (União dos Palmares).
            Dados individuais de pessoas não existem publicamente e não foram inventados como reais.
          </p>
        </div>
      </Card>

      {/* Hero */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div className="max-w-2xl">
            <div className="eyebrow">Diagnóstico territorial · Estado de Alagoas</div>
            <h1 className="mt-2 font-display text-3xl font-semibold leading-[1.1] text-ink sm:text-[40px]">
              Quilombolas de Alagoas
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
              Monitoramento de condições de vida, infraestrutura e mobilidade da população quilombola alagoana,
              georreferenciado pela malha do IBGE. <strong className="text-ink">98% vivem fora de territórios
              titulados</strong> — o maior percentual do Brasil.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-clay/30 bg-clay/10 px-3 py-1 text-[12px] font-semibold text-clay-deep">
              <MapPin className="h-4 w-4" />
              Piloto operacional: Quilombo Muquém · União dos Palmares
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 md:gap-6">
            {[
              { n: COMUNIDADE.quilombolas.toLocaleString("pt-BR"), l: "quilombolas" },
              { n: COMUNIDADE.comunidadesCertificadas, l: "comunidades" },
              { n: COMUNIDADE.municipiosComPresenca, l: "municípios" },
            ].map((s) => (
              <div key={s.l} className="text-center md:text-right">
                <div className="stat-num text-2xl font-semibold text-clay md:text-[32px]">{s.n}</div>
                <div className="eyebrow mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Retrato oficial */}
      <section>
        <SectionHeading index="01" eyebrow="Retrato oficial · Censo 2022 (IBGE)" title="Os quilombolas de Alagoas em números"
          description="Dados reais e verificáveis sobre a população quilombola alagoana e suas condições de saneamento."
          right={<DataTag tipo="oficial" texto="Fonte: IBGE / Palmares" />} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DADOS_OFICIAIS.map((d) => (
            <Card key={d.rotulo} className="flex flex-col p-5">
              <div className="text-[12.5px] font-semibold leading-snug text-ink-soft">{d.rotulo}</div>
              <div className="stat-num mt-2 text-4xl font-semibold text-clay">{d.valor}</div>
              <p className="mt-2 flex-1 text-[12.5px] leading-relaxed text-ink-soft">{d.detalhe}</p>
              <div className="mt-3 border-t border-line pt-2 font-mono text-[10px] uppercase tracking-wide text-ink-faint">
                Fonte: {d.fonte}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Mapa de Alagoas + ranking municípios */}
      <section>
        <SectionHeading index="02" eyebrow="Mapa geográfico · Alagoas" title="População quilombola por município"
          description="Cada círculo é um município de AL: o tamanho representa o nº de quilombolas; a cor, a concentração na população local (Censo 2022)."
          right={<Link href="/mapa" className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper/60 px-3 py-2 text-[13px] font-semibold text-ink hover:bg-paper-dark/60">Mapa completo <ArrowRight className="h-4 w-4" /></Link>} />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <MapBox height="400px" layers={{ score: true, ocorrencias: false, heatmap: false, familias: false }} />
          </div>
          <Card className="flex flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="eyebrow">Maior população quilombola</div>
              <DataTag tipo="oficial" texto="Censo 2022" />
            </div>
            <div className="space-y-3.5">
              {ranking.map((m, idx) => (
                <div key={m.codigo}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[13.5px] font-semibold text-ink">
                      <span className="mr-1.5 font-mono text-[11px] text-ink-faint">{idx + 1}.</span>{m.nome}
                    </span>
                    <span className="stat-num text-[14px] font-semibold" style={{ color: concColor(m.proporcao) }}>
                      {(m.quilombolas ?? 0).toLocaleString("pt-BR")}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper-dark">
                    <div className="h-full rounded-full" style={{ width: `${((m.quilombolas ?? 0) / maxQ) * 100}%`, background: concColor(m.proporcao) }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 border-t border-line pt-3 text-[11.5px] leading-relaxed text-ink-soft">
              Maior <strong>concentração</strong>: <strong className="text-clay-deep">Palestina (31,7%)</strong> e Jacaré dos Homens (24,7%).
              Único território titulado: <strong>Tabacaria</strong>, em Palmeira dos Índios.
            </p>
          </Card>
        </div>
      </section>

      {/* Saneamento (real) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-1 flex items-center justify-between">
            <div>
              <div className="eyebrow">Saneamento básico · Censo 2022</div>
              <h3 className="mt-1 font-display text-xl font-semibold text-ink">Domicílios sem saneamento adequado</h3>
            </div>
            <DataTag tipo="oficial" texto="IBGE" />
          </div>
          <SaneamentoComparacaoChart />
          <p className="mt-2 text-[12.5px] text-ink-soft">
            Quilombolas no Brasil enfrentam <strong className="text-clay-deep">quase 3× mais</strong> precariedade de
            saneamento que a população geral — desigualdade que o sistema ajuda a evidenciar e cobrar.
          </p>
        </Card>

        <Card className="flex flex-col p-5">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-forest" />
            <div className="eyebrow">Outros dados oficiais</div>
          </div>
          <ul className="space-y-3 text-[13px] leading-relaxed text-ink-soft">
            <li><strong className="stat-num text-clay-deep">66,5%</strong> com esgoto inadequado (fossa rudimentar, vala, rio).</li>
            <li><strong className="stat-num text-clay-deep">30%</strong> de cobertura de coleta de lixo em territórios.</li>
            <li><strong className="stat-num text-clay-deep">33,6%</strong> com água por rede geral em territórios delimitados.</li>
            <li><strong className="stat-num text-ink">21,9%</strong> convivem com as três carências ao mesmo tempo.</li>
          </ul>
          <div className="mt-auto border-t border-line pt-2 font-mono text-[10px] uppercase tracking-wide text-ink-faint">
            Fonte: Censo 2022 · IBGE
          </div>
        </Card>
      </section>

      {/* Operacional (piloto, ilustrativo) */}
      <section>
        <SectionHeading index="03" eyebrow="Gestão no piloto" title="Problema → Ação → Resultado"
          description="O sistema em operação: ocorrências viram ações e desfechos. Registros do piloto no Quilombo Muquém."
          right={<DataTag tipo="ilustrativo" texto="Registros do piloto" />} />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Alertas */}
          <Card className="flex flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="eyebrow">Alertas prioritários</div>
              <Link href="/alertas" className="font-mono text-[11px] text-clay hover:underline">ver todos</Link>
            </div>
            <div className="space-y-3">
              {alertasTop.map((a) => (
                <div key={a.id} className="rounded-xl border border-line bg-paper/50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <GravidadeBadge nivel={a.severidade} />
                    <span className="stat-num text-[13px] font-semibold text-clay-deep">P{a.prioridade}</span>
                  </div>
                  <div className="mt-2 text-[13.5px] font-semibold leading-snug text-ink">{a.titulo}</div>
                  <div className="mt-1 font-mono text-[10.5px] text-ink-faint">{a.setor} · {dataBR(a.data)}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Ações em destaque */}
          <div className="space-y-4 lg:col-span-2">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {acoesDestaque.map((a) => (
                <Card key={a.id} className="flex flex-col p-4">
                  <StatusBadge status={a.status} />
                  <h4 className="mt-2.5 font-display text-[15px] font-semibold leading-snug text-ink">{a.titulo}</h4>
                  <div className="mt-2 font-mono text-[10px] text-ink-faint">{a.ocorrenciasRel.length} ocorrência(s)</div>
                  <div className="mt-auto pt-3">
                    {a.resultado ? (
                      <div className="rounded-lg border border-forest/30 bg-forest/5 p-2 text-[11.5px] leading-snug text-forest-deep">
                        <span className="font-bold">Resultado:</span> {a.resultado}
                      </div>
                    ) : (
                      <div className="font-mono text-[10.5px] text-ink-faint">{a.orgao}</div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
            <Link href="/acoes" className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper/60 px-3.5 py-2 text-[13px] font-semibold text-ink hover:bg-paper-dark/60">
              Ver todas as ações <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, LabelList,
} from "recharts";
import { MIGRACOES, SANEAMENTO_COMP } from "@/lib/data";

const tickStyle = { fontFamily: "var(--font-plex-mono)", fontSize: 11, fill: "#8A7E6E" };
const tooltipStyle = {
  background: "#fffdf8", border: "1px solid #D8CDB8", borderRadius: 10,
  fontFamily: "var(--font-atkinson)", fontSize: 13, color: "#2A2018",
  boxShadow: "0 18px 40px -18px rgba(42,32,24,0.4)",
};

/** REAL — Censo 2022/IBGE: domicílios sem saneamento adequado (%). */
export function SaneamentoComparacaoChart() {
  return (
    <ResponsiveContainer width="100%" height={230}>
      <BarChart data={SANEAMENTO_COMP} margin={{ top: 24, right: 12, left: -14, bottom: 0 }}>
        <CartesianGrid stroke="#D8CDB8" strokeDasharray="2 4" vertical={false} />
        <XAxis dataKey="grupo" tick={{ ...tickStyle, fill: "#2A2018", fontFamily: "var(--font-atkinson)", fontSize: 13 }} axisLine={{ stroke: "#C3B59A" }} tickLine={false} />
        <YAxis domain={[0, 100]} tick={tickStyle} axisLine={false} tickLine={false} unit="%" />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(188,74,46,0.06)" }} formatter={(v) => [`${v}%`, "Sem saneamento adequado"]} />
        <Bar dataKey="valor" radius={[8, 8, 0, 0]} barSize={84}>
          {SANEAMENTO_COMP.map((d, i) => <Cell key={i} fill={d.cor} />)}
          <LabelList dataKey="valor" position="top" formatter={(v: number) => `${v}%`}
            style={{ fontFamily: "var(--font-plex-mono)", fontWeight: 600, fill: "#2A2018", fontSize: 14 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

const MOTIVO_LABEL: Record<string, string> = {
  trabalho: "Trabalho", estudo: "Estudo", saude: "Saúde",
  infraestrutura: "Infraestrutura", familia: "Família", outro: "Outro",
};
const MOTIVO_COR: Record<string, string> = {
  trabalho: "#BC4A2E", estudo: "#C2882B", saude: "#3E5C42",
  infraestrutura: "#8E3320", familia: "#6B8A6E", outro: "#8A7E6E",
};

/** ILUSTRATIVO — motivos das saídas registradas no piloto. */
export function MotivosMigracaoChart() {
  const counts: Record<string, number> = {};
  for (const m of MIGRACOES) counts[m.motivo] = (counts[m.motivo] || 0) + 1;
  const data = Object.entries(counts)
    .map(([motivo, total]) => ({ motivo: MOTIVO_LABEL[motivo], total, cor: MOTIVO_COR[motivo] }))
    .sort((a, b) => b.total - a.total);

  return (
    <ResponsiveContainer width="100%" height={Math.max(180, data.length * 46)}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
        <CartesianGrid stroke="#D8CDB8" strokeDasharray="2 4" horizontal={false} />
        <XAxis type="number" tick={tickStyle} axisLine={false} tickLine={false} allowDecimals={false} />
        <YAxis type="category" dataKey="motivo" tick={{ ...tickStyle, fill: "#2A2018", fontFamily: "var(--font-atkinson)" }}
          axisLine={false} tickLine={false} width={92} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(188,74,46,0.06)" }}
          formatter={(v) => [`${v} pessoas`, "Saídas"]} />
        <Bar dataKey="total" radius={[0, 6, 6, 0]} barSize={20}>
          {data.map((d, i) => <Cell key={i} fill={d.cor} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Polyline, Popup, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";
import { COMUNIDADE, FAMILIAS, OCORRENCIAS, MUNICIPIOS, FLUXO_MIGRACAO } from "@/lib/data";
import { dataBR } from "./ui";

export interface MapLayers {
  score?: boolean; // municípios (Censo 2022)
  familias?: boolean;
  ocorrencias?: boolean;
  heatmap?: boolean;
}

interface Props {
  mode?: "estado" | "migracao";
  height?: string;
  layers?: MapLayers;
}

// Cor por concentração de quilombolas no município (% — Censo 2022)
function concColor(p: number | null) {
  if (p === null) return "#8A7E6E";
  if (p >= 20) return "#8E3320";
  if (p >= 10) return "#BC4A2E";
  if (p >= 1) return "#C2882B";
  return "#6B8A6E";
}
const gravColor = (g: string) => (g === "alta" ? "#BC4A2E" : g === "media" ? "#C2882B" : "#3E5C42");
const raioAbs = (q: number) => Math.max(8, Math.min(28, 7 + Math.sqrt(q) / 3.2));

function HeatLayer({ on }: { on: boolean }) {
  const map = useMap();
  useEffect(() => {
    if (!on) return;
    const pts = OCORRENCIAS.map(
      (o) => [o.lat, o.lng, o.gravidade === "alta" ? 1 : o.gravidade === "media" ? 0.6 : 0.3] as [number, number, number]
    );
    // @ts-expect-error leaflet.heat amplia o objeto L em runtime
    const layer = L.heatLayer(pts, {
      radius: 38, blur: 28, max: 1.0, minOpacity: 0.25,
      gradient: { 0.2: "#3E5C42", 0.5: "#C2882B", 0.8: "#BC4A2E", 1.0: "#8E3320" },
    }).addTo(map);
    return () => { map.removeLayer(layer); };
  }, [on, map]);
  return null;
}

function FitTo({ pontos }: { pontos: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (pontos.length) map.fitBounds(L.latLngBounds(pontos), { padding: [50, 50] });
  }, [map, pontos]);
  return null;
}

export default function MapView({ mode = "estado", height = "500px", layers }: Props) {
  const L_: MapLayers = layers ?? { score: true, familias: false, ocorrencias: true, heatmap: true };
  const centroAL: [number, number] = [COMUNIDADE.centro.lat, COMUNIDADE.centro.lng];
  const piloto: [number, number] = [COMUNIDADE.piloto.lat, COMUNIDADE.piloto.lng];

  if (mode === "migracao") {
    const destinos = FLUXO_MIGRACAO.map((f) => [f.lat, f.lng] as [number, number]);
    return (
      <div className="overflow-hidden rounded-2xl border border-line shadow-soft" style={{ height }}>
        <MapContainer center={piloto} zoom={7} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
          <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" attribution="&copy; OpenStreetMap &copy; CARTO" />
          <FitTo pontos={[piloto, ...destinos]} />
          {FLUXO_MIGRACAO.map((f) => (
            <Polyline key={f.destino} positions={[piloto, [f.lat, f.lng]]}
              pathOptions={{ color: "#BC4A2E", weight: 1.5 + f.volume * 1.4, opacity: 0.55 }} />
          ))}
          <CircleMarker center={piloto} radius={9} pathOptions={{ color: "#2A2018", fillColor: "#3E5C42", fillOpacity: 1, weight: 2 }}>
            <Tooltip permanent direction="top">{COMUNIDADE.piloto.nome}</Tooltip>
          </CircleMarker>
          {FLUXO_MIGRACAO.map((f) => (
            <CircleMarker key={f.destino + "d"} center={[f.lat, f.lng]} radius={6 + f.volume * 2}
              pathOptions={{ color: "#8E3320", fillColor: "#BC4A2E", fillOpacity: 0.85, weight: 1.5 }}>
              <Popup>
                <strong>{f.destino}/{f.uf}</strong>
                <br />{f.volume} {f.volume === 1 ? "saída" : "saídas"}
                <br /><span style={{ color: "#5C5043" }}>motivo: {Object.entries(f.motivos).sort((a, b) => b[1] - a[1])[0][0]}</span>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line shadow-soft" style={{ height }}>
      <MapContainer center={centroAL} zoom={8} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
        <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" attribution="&copy; OpenStreetMap &copy; CARTO" />

        {L_.heatmap && <HeatLayer on />}

        {/* Municípios de Alagoas — Censo 2022 (REAL) */}
        {L_.score &&
          MUNICIPIOS.map((m) => {
            const cor = concColor(m.proporcao);
            if (m.tipo === "absoluto" && m.quilombolas !== null) {
              return (
                <CircleMarker key={m.codigo} center={[m.lat, m.lng]} radius={raioAbs(m.quilombolas)}
                  pathOptions={{ color: cor, fillColor: cor, fillOpacity: 0.45, weight: 2 }}>
                  <Tooltip permanent direction="top" offset={[0, -2]} className="muni-label">
                    {m.nome} · {m.quilombolas.toLocaleString("pt-BR")}
                  </Tooltip>
                  <Popup>
                    <strong>{m.nome}</strong>
                    <br />{m.quilombolas.toLocaleString("pt-BR")} quilombolas ({m.proporcao}% do município)
                    {m.destaque && <><br /><span style={{ color: "#8E3320" }}>{m.destaque}</span></>}
                    <br /><span style={{ fontFamily: "monospace", fontSize: 10 }}>Censo 2022 · IBGE</span>
                  </Popup>
                </CircleMarker>
              );
            }
            // destaque (proporção conhecida, sem nº absoluto): anel pontilhado
            return (
              <CircleMarker key={m.codigo} center={[m.lat, m.lng]} radius={11}
                pathOptions={{ color: cor, fillColor: cor, fillOpacity: 0.0, weight: 2.5, dashArray: "3 3" }}>
                <Tooltip direction="top">{m.nome}{m.proporcao !== null ? ` · ${m.proporcao}%` : ""}</Tooltip>
                <Popup>
                  <strong>{m.nome}</strong>
                  {m.proporcao !== null && <><br />{m.proporcao}% da população é quilombola</>}
                  {m.destaque && <><br /><span style={{ color: "#8E3320" }}>{m.destaque}</span></>}
                  <br /><span style={{ fontFamily: "monospace", fontSize: 10 }}>Censo 2022 · IBGE</span>
                </Popup>
              </CircleMarker>
            );
          })}

        {/* Ocorrências (ilustrativo, piloto) */}
        {L_.ocorrencias &&
          OCORRENCIAS.map((o) => (
            <CircleMarker key={o.id} center={[o.lat, o.lng]} radius={5}
              pathOptions={{ color: "#fffdf8", fillColor: gravColor(o.gravidade), fillOpacity: 0.95, weight: 1.5 }}>
              <Popup>
                <strong>{o.tipo}</strong> · {o.gravidade}
                <br /><span style={{ color: "#5C5043" }}>{o.descricao}</span>
                <br /><span style={{ fontFamily: "monospace", fontSize: 11 }}>{o.protocolo} · {dataBR(o.data)}</span>
              </Popup>
            </CircleMarker>
          ))}

        {/* Famílias (ilustrativo, piloto) */}
        {L_.familias &&
          FAMILIAS.map((f) => {
            const cor = f.acessoAgua === "sem_acesso" ? "#8E3320" : f.acessoAgua === "carro_pipa" ? "#C2882B" : "#3E5C42";
            return (
              <CircleMarker key={f.id} center={[f.lat, f.lng]} radius={4}
                pathOptions={{ color: "#2A2018", fillColor: cor, fillOpacity: 0.9, weight: 1 }}>
                <Popup>
                  <strong>{f.codigo}</strong> · {f.setor}
                  <br />{f.numMembros} membros · água: {f.acessoAgua.replace("_", "-")}
                </Popup>
              </CircleMarker>
            );
          })}
      </MapContainer>
    </div>
  );
}

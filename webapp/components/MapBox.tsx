"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import type { MapLayers } from "./MapView";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-line bg-paper-deep/50">
      <div className="flex items-center gap-2 text-ink-soft">
        <MapPin className="h-4 w-4 animate-pulse text-clay" />
        <span className="font-mono text-[12px]">carregando malha territorial…</span>
      </div>
    </div>
  ),
});

export default function MapBox(props: {
  mode?: "estado" | "migracao";
  height?: string;
  layers?: MapLayers;
}) {
  return <MapView {...props} />;
}

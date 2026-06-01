"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Siren, FileDown, ChevronDown, CircleDot } from "lucide-react";
import { ALERTAS } from "@/lib/data";

const TITULOS: Record<string, string> = {
  "/": "Painel de gestão",
  "/mapa": "Mapa do território",
  "/familias": "Cadastro de famílias",
  "/ocorrencias": "Monitoramento de ocorrências",
  "/acoes": "Ações & intervenções",
  "/alertas": "Alertas inteligentes",
  "/migracao": "Monitoramento de migração",
  "/linha-do-tempo": "Linha do tempo da comunidade",
};

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname();
  const titulo =
    TITULOS[pathname] ??
    TITULOS[Object.keys(TITULOS).find((k) => k !== "/" && pathname.startsWith(k)) ?? "/"];
  const alertasAbertos = ALERTAS.filter((a) => a.status === "aberto").length;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-paper/80 px-4 backdrop-blur-md sm:px-6">
      <button onClick={onMenu} className="rounded-md p-2 text-ink-soft hover:bg-paper-dark lg:hidden" aria-label="Abrir menu">
        <Menu className="h-5 w-5" />
      </button>

      <div className="min-w-0">
        <div className="eyebrow hidden sm:block">Raízes / {COMUNIDADE_UF}</div>
        <h1 className="truncate font-display text-lg font-semibold leading-tight text-ink sm:text-xl">
          {titulo}
        </h1>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        {/* Período */}
        <button className="hidden items-center gap-2 rounded-lg border border-line bg-paper/60 px-3 py-2 text-[13px] text-ink-soft hover:bg-paper-dark/60 sm:flex">
          <span className="font-mono text-[11px] text-ink-faint">Período</span>
          <span className="font-semibold text-ink">Últimos 90 dias</span>
          <ChevronDown className="h-3.5 w-3.5" />
        </button>

        {/* Status online */}
        <div className="hidden items-center gap-1.5 rounded-full border border-forest/30 bg-forest/10 px-3 py-1.5 text-[12px] font-semibold text-forest-deep md:flex">
          <CircleDot className="h-3.5 w-3.5" />
          Em tempo real
        </div>

        {/* Exportar */}
        <button className="hidden items-center gap-2 rounded-lg bg-ink px-3 py-2 text-[13px] font-semibold text-paper transition-colors hover:bg-clay-deep sm:flex">
          <FileDown className="h-4 w-4" />
          Exportar
        </button>

        {/* Alertas */}
        <Link
          href="/alertas"
          className="relative rounded-lg border border-line bg-paper/60 p-2.5 text-ink-soft hover:bg-paper-dark/60"
          aria-label="Alertas"
        >
          <Siren className="h-5 w-5" />
          {alertasAbertos > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-clay px-1 font-mono text-[10px] font-bold text-paper">
              {alertasAbertos}
            </span>
          )}
        </Link>

        {/* Usuário */}
        <div className="flex items-center gap-2 rounded-lg border border-line bg-paper/60 py-1 pl-1 pr-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-forest font-display text-sm font-bold text-paper">
            J
          </div>
          <div className="hidden leading-tight sm:block">
            <div className="text-[13px] font-semibold text-ink">Seu João</div>
            <div className="font-mono text-[10px] text-ink-faint">Liderança local</div>
          </div>
        </div>
      </div>
    </header>
  );
}

const COMUNIDADE_UF = "Alagoas";

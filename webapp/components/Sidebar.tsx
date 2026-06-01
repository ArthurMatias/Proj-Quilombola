"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Map, Home, Megaphone, ListChecks,
  Route, History, Siren, WifiOff, X,
} from "lucide-react";
import { COMUNIDADE } from "@/lib/data";

const GRUPOS = [
  {
    titulo: "Diagnóstico",
    itens: [
      { href: "/", rotulo: "Painel", icon: LayoutDashboard },
      { href: "/mapa", rotulo: "Mapa do território", icon: Map },
      { href: "/familias", rotulo: "Famílias", icon: Home },
      { href: "/ocorrencias", rotulo: "Ocorrências", icon: Megaphone },
    ],
  },
  {
    titulo: "Gestão",
    itens: [
      { href: "/acoes", rotulo: "Ações & intervenções", icon: ListChecks },
      { href: "/alertas", rotulo: "Alertas", icon: Siren },
    ],
  },
  {
    titulo: "Análise",
    itens: [
      { href: "/migracao", rotulo: "Migração", icon: Route },
      { href: "/linha-do-tempo", rotulo: "Linha do tempo", icon: History },
    ],
  },
];

function Emblema() {
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden>
      <circle cx="20" cy="20" r="18" fill="none" stroke="#BC4A2E" strokeWidth="1.4" />
      <circle cx="20" cy="20" r="12.5" fill="none" stroke="#C2882B" strokeWidth="1.4" />
      <circle cx="20" cy="20" r="7" fill="none" stroke="#3E5C42" strokeWidth="1.4" />
      <circle cx="20" cy="20" r="2.4" fill="#BC4A2E" />
      <path d="M20 38 L20 27 M20 31 L14 36 M20 31 L26 36" stroke="#3E5C42" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();

  return (
    <>
      {/* Backdrop mobile */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-ink/40 backdrop-blur-sm transition-opacity lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-line bg-paper-deep/85 backdrop-blur-md transition-transform duration-300 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 border-b border-line px-5 py-5">
          <Emblema />
          <div className="leading-tight">
            <div className="font-display text-2xl font-semibold tracking-tight text-ink">Raízes</div>
            <div className="eyebrow mt-0.5">Monitoramento territorial</div>
          </div>
          <button onClick={onClose} className="ml-auto rounded-md p-1 text-ink-soft hover:bg-paper-dark lg:hidden" aria-label="Fechar menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Comunidade ativa */}
        <div className="mx-4 mt-4 rounded-xl border border-line bg-clay/5 px-4 py-3">
          <div className="eyebrow">Recorte territorial</div>
          <div className="mt-1 font-display text-[15px] font-semibold leading-snug text-ink">
            {COMUNIDADE.nome}
          </div>
          <div className="mt-1 font-mono text-[11px] text-ink-soft">
            {COMUNIDADE.uf} · {COMUNIDADE.quilombolas.toLocaleString("pt-BR")} quilombolas · {COMUNIDADE.comunidadesCertificadas} comunidades
          </div>
        </div>

        {/* Navegação */}
        <nav className="mt-5 flex-1 space-y-6 overflow-y-auto px-3 pb-4">
          {GRUPOS.map((grupo) => (
            <div key={grupo.titulo}>
              <div className="eyebrow px-3 pb-2">{grupo.titulo}</div>
              <div className="space-y-0.5">
                {grupo.itens.map((item) => {
                  const ativo = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] transition-colors ${
                        ativo
                          ? "bg-clay/10 font-bold text-clay-deep"
                          : "text-ink-soft hover:bg-paper-dark/60 hover:text-ink"
                      }`}
                    >
                      {ativo && <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-clay" />}
                      <Icon className={`h-[18px] w-[18px] ${ativo ? "text-clay" : "text-ink-faint group-hover:text-ink-soft"}`} />
                      {item.rotulo}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Rodapé: estado offline-first */}
        <div className="border-t border-line px-4 py-3">
          <div className="flex items-center gap-2 text-[12px] text-ink-soft">
            <WifiOff className="h-4 w-4 text-ochre-deep" />
            <span>Modo campo — <span className="font-semibold text-ink">offline-first</span></span>
          </div>
          <div className="mt-1 font-mono text-[10px] text-ink-faint">
            sincronizado há 2 min · 0 pendências
          </div>
        </div>
      </aside>
    </>
  );
}

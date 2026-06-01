"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="relative z-10 min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="flex min-h-screen flex-col">
        <Topbar onMenu={() => setOpen(true)} />
        <main key={pathname} className="flex-1 animate-fade-up px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1180px]">{children}</div>
        </main>
        <footer className="border-t border-line px-6 py-4">
          <p className="text-center font-mono text-[11px] leading-relaxed text-ink-faint">
            Raízes · Quilombolas de Alagoas. Dados demográficos/saneamento: <span className="text-forest-deep">Censo 2022 · IBGE</span> e
            Palmares/Iteral (reais). Registros operacionais: <span className="text-ochre-deep">ilustrativos</span> (piloto Quilombo Muquém).
            Arquitetura: Next.js · PostGIS · malha IBGE (SIRGAS 2000) · LGPD.
          </p>
        </footer>
      </div>
    </div>
  );
}

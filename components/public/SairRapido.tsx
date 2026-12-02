"use client";
// "SAIR RÁPIDO" (dono, 02/12/2026 — proposta de modernização): para quem está denunciando perto do agressor. Apaga o rascunho e troca a
// página por uma neutra (Configuração → "Página do Sair rápido"), sem deixar voltar com o botão Voltar do navegador.
import { LogOut } from "lucide-react";
import { useConfiguracao } from "./AoVivo";
import { sairRapido, sairRapidoUrl } from "@/lib/acolhimento";

export default function SairRapido({ className = "" }: { className?: string }) {
  const c = useConfiguracao();
  return (
    <button type="button" className={`sair-rapido ${className}`} onClick={() => sairRapido(sairRapidoUrl(c))} title="Fecha esta página e abre uma página neutra">
      <LogOut size={15} /> Sair rápido
    </button>
  );
}

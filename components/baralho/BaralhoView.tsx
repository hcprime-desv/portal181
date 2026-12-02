"use client";

import { useState } from "react";
import Link from "next/link";
import { User } from "lucide-react";
import type { Baralho, CartaBaralho } from "@/types/baralho";
import NaipeIcon, { corNaipe } from "./NaipeIcon";
import Lightbox from "@/components/public/Lightbox";
import { useIdioma } from "@/components/public/Idioma";
import { em } from "@/lib/i18n";

/** nome do naipe no idioma (o banco guarda em português: copas, espadas, ouros, paus) */
const NAIPES: Record<string, [string, string]> = { copas: ["Hearts", "Corazones"], espadas: ["Spades", "Picas"], ouros: ["Diamonds", "Diamantes"], paus: ["Clubs", "Tréboles"] };

export default function BaralhoView({
  baralho,
  cartas,
}: {
  baralho: Baralho;
  cartas: CartaBaralho[];
}) {
  const { idioma } = useIdioma();
  const L = em(idioma);
  const nomeNaipe = (n: string) => { const pt = n.charAt(0).toUpperCase() + n.slice(1); const tr = NAIPES[n.toLowerCase()]; return tr ? L(pt, tr[0], tr[1]) : pt; };
  const [naipeAtivo, setNaipeAtivo] = useState<string | "todos">("todos");
  const [fotoAmpliada, setFotoAmpliada] = useState<{ src: string; alt: string } | null>(null);

  const cartasFiltradas =
    naipeAtivo === "todos" ? cartas : cartas.filter((c) => c.naipe === naipeAtivo);

  return (
    <>
      <div className="suit-tabs">
        <button
          type="button"
          className="suit-tab"
          data-active={naipeAtivo === "todos"}
          onClick={() => setNaipeAtivo("todos")}
        >
          {L("Todos", "All", "Todos")} ({cartas.length})
        </button>
        {baralho.naipes.map((naipe) => (
          <button
            key={naipe}
            type="button"
            className="suit-tab"
            data-active={naipeAtivo === naipe}
            onClick={() => setNaipeAtivo(naipe)}
          >
            <NaipeIcon naipe={naipe} />
            {nomeNaipe(naipe)}
          </button>
        ))}
      </div>

      {cartasFiltradas.length === 0 && (
        <p style={{ color: "var(--muted)" }}>{L("Nenhuma carta cadastrada neste naipe ainda.", "No cards in this suit yet.", "Todavía no hay cartas en este palo.")}</p>
      )}

      <div className="cards-grid">
        {cartasFiltradas.map((carta) => (
          <div key={carta.id} className="playing-card">
            <span className={`valor suit-${corNaipe(carta.naipe)}`}>
              {carta.valor} <NaipeIcon naipe={carta.naipe} />
            </span>
            <div className="foto">
              {carta.fotoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={carta.fotoUrl}
                  alt={carta.nome ?? ""}
                  style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 8 }}
                  onClick={() => setFotoAmpliada({ src: carta.fotoUrl!, alt: carta.nome ?? "" })}
                />
              ) : (
                <User size={36} color="#7688a0" />
              )}
            </div>
            <span className="nome">{carta.nome ?? L("Não identificado", "Unidentified", "No identificado")}</span>
            <Link
              href={carta.procuradoId ? `/denuncie?procuradoId=${carta.procuradoId}` : "/denuncie"}
              className="playing-card-btn"
            >
              {L("Tenho uma informação", "I have information", "Tengo información")}
            </Link>
          </div>
        ))}
      </div>

      {fotoAmpliada && (
        <Lightbox src={fotoAmpliada.src} alt={fotoAmpliada.alt} onClose={() => setFotoAmpliada(null)} />
      )}
    </>
  );
}

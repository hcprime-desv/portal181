"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { User } from "lucide-react";
import { subscribeProcurados } from "@/lib/data";
import type { Procurado } from "@/types/conteudo";
import Lightbox from "./Lightbox";
import { useIdioma } from "@/components/public/Idioma";
import { em } from "@/lib/i18n";

// `dadosIniciais` vem do Server Component (page.tsx, via listarProcurados)
// pra a primeira renderização já sair com conteúdo real no HTML (SSR/SEO).
// A partir da hidratação, o onSnapshot assume e mantém a lista atualizada
// em tempo real sem precisar de F5 — mesma função de sempre
// (subscribeProcurados), só que agora começa com dado de verdade em vez
// de null/"Carregando...".
export default function ProcuradosLista({ dadosIniciais }: { dadosIniciais: Procurado[] }) {
  const L = em(useIdioma().idioma);
  const [procurados, setProcurados] = useState<Procurado[]>(dadosIniciais);
  const [fotoAmpliada, setFotoAmpliada] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    const unsub = subscribeProcurados(setProcurados);
    return () => unsub();
  }, []);

  return (
    <>
      {procurados.length === 0 && (
        <div className="notice">{L("Nenhum procurado cadastrado no momento.", "No wanted persons listed at the moment.", "No hay buscados registrados por el momento.")}</div>
      )}
      <div className="people-grid">
        {procurados.map((p) => (
          <div className="person" key={p.id}>
            <div className="photo">
              <span className="tag tag-photo">{L("PROCURADO", "WANTED", "BUSCADO")}</span>
              {p.fotoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.fotoUrl}
                  alt={p.nome}
                  className="photo-clicavel"
                                    onClick={() => setFotoAmpliada({ src: p.fotoUrl!, alt: p.nome })}
                />
              ) : (
                <User size={48} color="#7688a0" />
              )}
            </div>
            <div className="person-info">
              <strong>{p.nome}</strong>
              <p>
                {p.motivo ?? L("Informações oficiais disponíveis", "Official information available", "Información oficial disponible")}
                {p.municipio ? ` · ${p.municipio}` : ""}
              </p>
              {p.recompensa ? <p style={{ fontWeight: 700 }}>💰 {L("Recompensa", "Reward", "Recompensa")}: {p.recompensa}</p> : null}
              <Link href={`/denuncie?procuradoId=${p.id}`} className="btn btn-white">
                {L("Tenho uma informação", "I have information", "Tengo información")}
              </Link>
            </div>
          </div>
        ))}
      </div>
      {fotoAmpliada && (
        <Lightbox src={fotoAmpliada.src} alt={fotoAmpliada.alt} onClose={() => setFotoAmpliada(null)} />
      )}
    </>
  );
}

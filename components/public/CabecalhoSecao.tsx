"use client";
// CABEÇALHO CONFIGURÁVEL das páginas fixas e dinâmicas (dono, 02/12/2026 — lib/paginasFixas.ts): textos e fundo do
// /admin → Configuração do site → aba "Páginas" (ao vivo pelo AoVivoProvider), no idioma da tela. Em branco = o padrão.
import type { Fundo } from "@/lib/admin/tipos";
import { estiloCabecalho, textoCabecalho, type TextosCabecalho } from "@/lib/paginasFixas";
import { useConfiguracao } from "./AoVivo";
import { useIdioma } from "./Idioma";
import { CabecalhoPagina, imagemSecao, type Secao } from "./CabecalhoPagina";

export default function CabecalhoSecao({ secao, titulo, chamada, resumo, fundoProprio, textosProprios, children }: {
  secao: Secao;
  /** textos padrão (já no idioma — dicionário ou o cadastro da página) */
  titulo: string; chamada?: string; resumo?: string;
  /** página dinâmica: o fundo e os textos do cadastro dela valem antes do padrão das páginas */
  fundoProprio?: Fundo; textosProprios?: TextosCabecalho;
  children?: React.ReactNode;
}) {
  const c = useConfiguracao();
  const { idioma } = useIdioma();
  const cfg = c.paginasFixas?.[secao];
  const fundo = fundoProprio?.tipo && fundoProprio.tipo !== "padrao" ? fundoProprio : cfg?.fundo;
  const e = estiloCabecalho(fundo, imagemSecao(secao));
  return (
    <CabecalhoPagina
      titulo={textosProprios?.titulo || textoCabecalho(cfg, idioma, "titulo", titulo) || titulo}
      chamada={textosProprios?.chamada || textoCabecalho(cfg, idioma, "chamada", chamada)}
      resumo={textosProprios?.resumo || textoCabecalho(cfg, idioma, "resumo", resumo)}
      fundoCss={e.css} liso={e.liso} escuro={e.escuro}
      credito={fundo?.tipo === "imagem" ? fundo.credito : undefined}
    >{children}</CabecalhoPagina>
  );
}

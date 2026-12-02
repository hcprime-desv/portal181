import type { Metadata } from "next";
import { Search } from "lucide-react";
import { buscarConteudo } from "@/lib/busca";
import BuscaResultados from "@/components/public/BuscaResultados";
import { CorpoPagina } from "@/components/public/CabecalhoPagina";
import CabecalhoSecao from "@/components/public/CabecalhoSecao";
import { tradutor } from "@/lib/i18nServidor";

export const metadata: Metadata = { title: "Busca" };

// Depende do texto digitado (searchParams): renderiza a cada acesso. O
// formulário é um GET puro para /busca — funciona até sem JavaScript.
export default async function BuscaPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const t = await tradutor();
  const query = (q ?? "").trim();
  const resultados = await buscarConteudo(query);
  return (
    <>
      <CabecalhoSecao secao="busca" chamada={t("pag.busca.chamada")} titulo={t("pag.busca.titulo")} resumo={t("pag.busca.resumo")}>
        <form action="/busca" method="get" role="search" className="busca-form">
          <input type="search" name="q" defaultValue={query} placeholder={t("busca.ph")} aria-label={t("menu.buscar")} />
          <button type="submit" className="btn btn-primary"><Search size={18} /> {t("gd.buscar")}</button>
        </form>
      </CabecalhoSecao>
      <CorpoPagina>
        <BuscaResultados query={query} resultados={resultados} />
      </CorpoPagina>
    </>
  );
}

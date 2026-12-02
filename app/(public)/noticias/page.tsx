import type { Metadata } from "next";
import { listarNoticias } from "@/lib/data";
import NoticiasLista from "@/components/public/NoticiasLista";
import Pagina from "@/components/public/CabecalhoPagina";
import { tradutor } from "@/lib/i18nServidor";

export const metadata: Metadata = { title: "Notícias e Resultados" };
export const revalidate = 300;

export default async function NoticiasPage() {
  const t = await tradutor();
  const noticias = await listarNoticias();
  return (
    <Pagina secao="noticias" chamada={t("pag.noticias.chamada")} titulo={t("pag.noticias.titulo")} resumo={t("pag.noticias.resumo")}>
      <NoticiasLista dadosIniciais={noticias} />
    </Pagina>
  );
}

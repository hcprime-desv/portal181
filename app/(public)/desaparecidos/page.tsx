import type { Metadata } from "next";
import { listarDesaparecidos } from "@/lib/data";
import DesaparecidosLista from "@/components/public/DesaparecidosLista";
import Pagina from "@/components/public/CabecalhoPagina";
import { tradutor } from "@/lib/i18nServidor";

export const metadata: Metadata = { title: "Pessoas Desaparecidas" };
export const revalidate = 300;

export default async function DesaparecidosPage() {
  const t = await tradutor();
  const desaparecidos = await listarDesaparecidos();
  return (
    <Pagina secao="desaparecidos" chamada={t("pag.desaparecidos.chamada")} titulo={t("pag.desaparecidos.titulo")} resumo={t("pag.desaparecidos.resumo")}>
      <DesaparecidosLista dadosIniciais={desaparecidos} />
    </Pagina>
  );
}

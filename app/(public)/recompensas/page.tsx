import type { Metadata } from "next";
import { listarRecompensas } from "@/lib/data";
import RecompensasLista from "@/components/public/RecompensasLista";
import Pagina from "@/components/public/CabecalhoPagina";
import { tradutor } from "@/lib/i18nServidor";

export const metadata: Metadata = { title: "Recompensas" };
export const revalidate = 300;

export default async function RecompensasPage() {
  const t = await tradutor();
  const recompensas = await listarRecompensas();
  return (
    <Pagina secao="recompensas" chamada={t("pag.recompensas.chamada")} titulo={t("pag.recompensas.titulo")} resumo={t("pag.recompensas.resumo")}>
      <RecompensasLista dadosIniciais={recompensas} />
    </Pagina>
  );
}

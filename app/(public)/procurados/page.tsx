import type { Metadata } from "next";
import { listarProcurados } from "@/lib/data";
import ProcuradosLista from "@/components/public/ProcuradosLista";
import Pagina from "@/components/public/CabecalhoPagina";
import { tradutor } from "@/lib/i18nServidor";

export const metadata: Metadata = { title: "Procurados pela Justiça" };
// ISR a cada 5 min; quem está com a página aberta recebe a mudança na hora (onSnapshot).
export const revalidate = 300;

export default async function ProcuradosPage() {
  const t = await tradutor();
  const procurados = await listarProcurados();
  return (
    <Pagina secao="procurados" chamada={t("pag.procurados.chamada")} titulo={t("pag.procurados.titulo")} resumo={t("pag.procurados.resumo")}>
      <ProcuradosLista dadosIniciais={procurados} />
    </Pagina>
  );
}

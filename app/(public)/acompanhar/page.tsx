import type { Metadata } from "next";
import AcompanharForm from "@/components/denuncia/AcompanharForm";
import Pagina from "@/components/public/CabecalhoPagina";
import { tradutor } from "@/lib/i18nServidor";

export const metadata: Metadata = { title: "Acompanhar Denúncia" };

export default async function AcompanharPage() {
  const t = await tradutor();
  return (
    <Pagina secao="acompanhar" chamada={t("pag.acompanhar.chamada")} titulo={t("pag.acompanhar.titulo")} resumo={t("pag.acompanhar.resumo")}>
      <AcompanharForm />
    </Pagina>
  );
}

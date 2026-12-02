import type { Metadata } from "next";
import DenunciaWizard from "@/components/denuncia/DenunciaWizard";
import ConfirmacaoPrevia from "@/components/denuncia/ConfirmacaoPrevia";
import Pagina from "@/components/public/CabecalhoPagina";
import { tradutor } from "@/lib/i18nServidor";

export const metadata: Metadata = { title: "Fazer uma Denúncia" };

// ?natureza=<nome> (busca e grupos da página inicial) já abre o formulário na etapa 2 com o tipo escolhido.
export default async function DenunciePage({ searchParams }: { searchParams: Promise<{ natureza?: string; previa?: string }> }) {
  const t = await tradutor();
  const sp = await searchParams;
  return (
    <Pagina secao="denuncie" chamada={t("pag.denuncie.chamada")} titulo={t("pag.denuncie.titulo")} resumo={t("pag.denuncie.resumo")} estreito>
      {/* SÓ EM DESENVOLVIMENTO: ?previa=confirmacao|sensivel mostra a confirmação sem gravar denúncia (capturas e testes) */}
      {process.env.NODE_ENV !== "production" && (sp?.previa === "confirmacao" || sp?.previa === "sensivel")
        ? <ConfirmacaoPrevia sensivel={sp.previa === "sensivel"} />
        : <DenunciaWizard naturezaInicial={sp?.natureza || ""} />}
    </Pagina>
  );
}

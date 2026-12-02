import type { Metadata } from "next";
import DenunciaWizard from "@/components/denuncia/DenunciaWizard";
import ConfirmacaoPrevia from "@/components/denuncia/ConfirmacaoPrevia";
import Pagina from "@/components/public/CabecalhoPagina";

export const metadata: Metadata = { title: "Fazer uma Denúncia" };

// ?natureza=<nome> (busca e grupos da página inicial) já abre o formulário na etapa 2 com o tipo escolhido.
export default async function DenunciePage({ searchParams }: { searchParams: Promise<{ natureza?: string; previa?: string }> }) {
  const sp = await searchParams;
  return (
    <Pagina secao="denuncie" chamada="Denúncia anônima" titulo="Fazer uma Denúncia" resumo="Você não precisa se identificar. Sua informação é muito importante." estreito>
      {/* SÓ EM DESENVOLVIMENTO: ?previa=confirmacao|sensivel mostra a confirmação sem gravar denúncia (capturas e testes) */}
      {process.env.NODE_ENV !== "production" && (sp?.previa === "confirmacao" || sp?.previa === "sensivel")
        ? <ConfirmacaoPrevia sensivel={sp.previa === "sensivel"} />
        : <DenunciaWizard naturezaInicial={sp?.natureza || ""} />}
    </Pagina>
  );
}

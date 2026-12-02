"use client";
// Prévia da confirmação (SÓ EM DESENVOLVIMENTO — app/(public)/denuncie/page.tsx): mostra as duas versões sem gravar denúncia.
import ConfirmacaoDenuncia from "./ConfirmacaoDenuncia";

export default function ConfirmacaoPrevia({ sensivel }: { sensivel: boolean }) {
  return <ConfirmacaoDenuncia protocolo="20261202.143205-483" sensivel={sensivel} onNovaDenuncia={() => { window.location.href = "/denuncie"; }} />;
}

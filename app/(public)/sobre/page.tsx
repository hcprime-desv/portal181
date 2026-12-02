import type { Metadata } from "next";
import Link from "next/link";
import { Eye, Shield, CheckCircle2, HeartHandshake, Send, Phone } from "lucide-react";
import Pagina from "@/components/public/CabecalhoPagina";
import { tradutor } from "@/lib/i18nServidor";

export const metadata: Metadata = { title: "Como funciona o 181" };

const ITENS = [
  { icon: Eye, cor: "azul", titulo: "home.anonimo", texto: "sobre.anonimoTxt" },
  { icon: Shield, cor: "verde", titulo: "home.seguro", texto: "home.seguroTxt" },
  { icon: CheckCircle2, cor: "roxo", titulo: "sobre.eficiente", texto: "sobre.eficienteTxt" },
  { icon: HeartHandshake, cor: "laranja", titulo: "sobre.resultados", texto: "sobre.resultadosTxt" },
] as const;

export default async function SobrePage() {
  const t = await tradutor();
  return (
    <Pagina secao="sobre" chamada={t("pag.sobre.chamada")} titulo={t("pag.sobre.titulo")} resumo={t("pag.sobre.resumo")}>
      <div className="grade-numeros">
        {ITENS.map(({ icon: Icon, cor, titulo, texto }) => (
          <div className="card" key={titulo}>
            <span className={`icon-circ ${cor}`}><Icon size={22} /></span>
            <div><strong>{t(titulo)}</strong><span>{t(texto)}</span></div>
          </div>
        ))}
      </div>
      <div className="cta" style={{ marginTop: 34 }}>
        <div>
          <h2>{t("sobre.pronto")}</h2>
          <p>{t("sobre.prontoTxt")}</p>
        </div>
        <div className="cta-acoes">
          <Link href="/denuncie" className="btn btn-red"><Send size={18} /> {t("menu.fazerDenuncia")}</Link>
          <a href="tel:181" className="btn btn-outline"><Phone size={18} /> {t("rodape.ligar")}</a>
        </div>
      </div>
    </Pagina>
  );
}

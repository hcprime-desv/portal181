"use client";

// Rodapé no layout do site padrão (footer-grid/footer-marca/footer-fim):
// logo branco + texto, colunas "Denúncia", "Consultas", "Institucional"
// (páginas com "Exibir em: Rodapé") e "Contato", e a linha final com a
// assinatura da P2P Corp. Tudo da Configuração do site e das Páginas (/admin).
import Link from "next/link";
import { useEffect, useState } from "react";
import { subscribePaginasPublicadas } from "@/lib/data";
import { nomeDoSite, useConfiguracao } from "./AoVivo";
import { useIdioma } from "./Idioma";
import { LogoMarca } from "./Header";
import type { Pagina } from "@/types/conteudo";

const soDigitos = (v?: string) => (v || "").replace(/\D/g, "");

export default function Footer({ paginasIniciais }: { paginasIniciais: Pagina[] }) {
  const c = useConfiguracao();
  const { t, idioma } = useIdioma();
  const [paginas, setPaginas] = useState(paginasIniciais);
  useEffect(() => subscribePaginasPublicadas(setPaginas), []);
  const doRodape = paginas.filter((p) => (p.local ?? "Rodapé") === "Rodapé");
  return (
    <footer>
      <div className="container">
        <div className="footer-grid">
          <div className="footer-marca">
            <LogoMarca branco />
            <p>{(idioma === "pt" && c.textoRodape) || t("rodape.texto")}</p>
          </div>
          <div>
            <h4>{t("rodape.denuncia")}</h4>
            {c.menuDenuncie !== false && <Link href="/denuncie">{t("menu.fazerDenuncia")}</Link>}
            <Link href="/acompanhar">{t("rodape.acompanhar")}</Link>
            <a href="tel:181">{t("rodape.ligar")}</a>
          </div>
          <div>
            <h4>{t("rodape.consultas")}</h4>
            {c.menuProcurados !== false && <Link href="/procurados">{t("menu.procurados")}</Link>}
            {c.menuDesaparecidos !== false && <Link href="/desaparecidos">{t("menu.desaparecidos")}</Link>}
            {c.menuRecompensas !== false && <Link href="/recompensas">{t("menu.recompensas")}</Link>}
            {c.menuNoticias !== false && <Link href="/noticias">{t("menu.noticias")}</Link>}
            <Link href="/busca">{t("menu.buscar")}</Link>
          </div>
          <div>
            <h4>{t("menu.institucional")}</h4>
            {c.menuSobre !== false && <Link href="/sobre">{t("menu.sobre")}</Link>}
            {doRodape.map((p) => <Link key={p.id} href={`/paginas/${p.slug}`}>{p.titulo}</Link>)}
          </div>
          <div>
            <h4>{t("rodape.contato")}</h4>
            <a href="tel:181">{t("rodape.disque")}</a>
            {c.telefone && <a href={`tel:+55${soDigitos(c.telefone)}`}>{c.telefone}</a>}
            {c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}
            {c.endereco && <p>{c.endereco}</p>}
          </div>
        </div>
        <div className="footer-fim">
          <div className="copy">
            <span>© {new Date().getFullYear()} {nomeDoSite(c)}. {t("rodape.direitos")}</span>
            <span>{t("rodape.lema")}</span>
          </div>
          <div className="copy">
            <span>Tecnologia P2P Corp</span>
            <Link href="/admin">{t("rodape.restrita")}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

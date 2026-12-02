"use client";
// MOLDURA DO SITE (dono, 01/12/2026: "o layout não pode ser só da página inicial — vale para TODA a aplicação, menos /admin
// e /central"). O layout escolhido no /admin → Modelos e fontes (lib/layoutsHome.ts) decide a moldura de TODAS as páginas
// públicas: Clássico/Institucional/Impacto/Compacto = o topo padrão (Header); Menu lateral, Tela dividida, Mosaico e Jornal
// = a navegação própria deles (aqui). A página inicial de cada um fica em components/home/*. Estilos: app/modelos.css (ml-*).
// PRÉVIA: ?layout=<id> (e ?visual=, ?fonte=) fica guardada NA ABA (sessionStorage) enquanto se navega; "Sair da prévia" limpa.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen, ChevronRight, Eye, Headset, Home, Lock, Megaphone, Phone, ScanSearch, Search, Send, Spade, Trophy, UserSearch, X,
} from "lucide-react";
import Header, { LogoMarca, LogoTopo, useMenu, type ItemMenu } from "./Header";
import ForaDaCentral from "./ForaDaCentral";
import Footer from "./Footer";
import { BotaoTema } from "./Tema";
import { useConfiguracao } from "./AoVivo";
import { useIdioma } from "./Idioma";
import { IDIOMAS } from "@/lib/i18n";
import { bannerDaHome } from "@/lib/paginasFixas";
import { textosHome } from "@/lib/paginasFixas";
import TituloDestaque from "@/components/home/TituloDestaque";
import { LAYOUTS_HOME, layoutDe, type IdLayout } from "@/lib/layoutsHome";
import type { Baralho } from "@/types/baralho";
import type { Pagina } from "@/types/conteudo";

const CHAVE_PREVIA = "previa-layout";
const COM_MOLDURA: IdLayout[] = ["lateral", "dividida", "mosaico", "jornal"];

/** Layout em uso: a prévia da aba (?layout= / sessionStorage) ou o da Configuração. */
export function useLayoutSite() {
  const c = useConfiguracao();
  const rota = usePathname() || "/";
  const [previa, setPrevia] = useState<string | null>(null);
  useEffect(() => {
    let v: string | null = null;
    try {
      const q = new URLSearchParams(window.location.search);
      v = q.get("layout") || q.get("modelo");
      if (q.get("previa") === "sair") { ["previa-layout", "previa-visual", "previa-fonte"].forEach((k) => sessionStorage.removeItem(k)); v = null; }
      else if (v && LAYOUTS_HOME.some((l) => l.id === v)) sessionStorage.setItem(CHAVE_PREVIA, v);
      else v = sessionStorage.getItem(CHAVE_PREVIA);
    } catch { /* sem sessionStorage: só a URL */ }
    setPrevia(v && LAYOUTS_HOME.some((l) => l.id === v) ? v : null);
  }, [rota]);
  return { layout: layoutDe(previa || c.layoutHome), previa };
}

const ehAtual = (href: string, rota: string) => (href === "/" ? rota === "/" : rota === href || rota.startsWith(href + "/"));
function icone(href: string, t = 18) {
  if (href === "/") return <Home size={t} />;
  if (href.startsWith("/procurados")) return <ScanSearch size={t} />;
  if (href.startsWith("/desaparecidos")) return <UserSearch size={t} />;
  if (href.startsWith("/baralho")) return <Spade size={t} />;
  if (href.startsWith("/recompensas")) return <Trophy size={t} />;
  if (href.startsWith("/noticias")) return <Megaphone size={t} />;
  if (href.startsWith("/admin")) return <Lock size={t} />;
  if (href.startsWith("/central")) return <Headset size={t} />;
  return <BookOpen size={t} />;
}
/** Itens soltos (sem o grupo Restrito — fica no rodapé): para os menus de uma linha só. */
const planos = (itens: ItemMenu[]) => itens.flatMap((g) => (g.tipo === "link" ? [g.link] : g.itens.some((i) => i.href === "/admin") ? [] : g.itens));

function AvisoPrevia({ layout }: { layout: IdLayout }) {
  const nome = LAYOUTS_HOME.find((l) => l.id === layout)?.nome;
  const { t } = useIdioma();
  return (
    <div className="ml-previa" role="status">
      <Eye size={15} /> {t("ml.previa")} <b>{nome}</b>
      <a href="/?previa=sair" title="Voltar ao layout salvo"><X size={14} /> {t("ml.sairPrevia")}</a>
    </div>
  );
}

export default function Moldura({ baralhosIniciais, paginasIniciais, children }: {
  baralhosIniciais: Baralho[]; paginasIniciais: Pagina[]; children: React.ReactNode;
}) {
  const rodape = <Footer paginasIniciais={paginasIniciais} />;
  const c = useConfiguracao();
  const rota = usePathname() || "/";
  const { layout, previa } = useLayoutSite();
  const { itens } = useMenu(baralhosIniciais, paginasIniciais);
  const { t, idioma } = useIdioma();
  const H = textosHome(c, idioma); // textos do topo (Configuração → Página inicial)
  const denunciar = c.menuDenuncie !== false;
  const aviso = previa ? <AvisoPrevia layout={layout} /> : null;
  // na prévia, "Início" volta para a página inicial DO LAYOUT em prévia
  const h = (href: string) => (href === "/" && previa ? `/?layout=${previa}` : href);

  if (rota.startsWith("/central") || !COM_MOLDURA.includes(layout)) {
    return (
      <>
        <div className="topo-fixo"><ForaDaCentral><Header baralhosIniciais={baralhosIniciais} paginasIniciais={paginasIniciais} /></ForaDaCentral></div>
        <main id="conteudo">{children}</main>
        {rodape}
        {aviso}
      </>
    );
  }

  if (layout === "lateral") {
    return (
      <div className="ml-lat">
        <aside className="hm-lat-barra">
          <Link href={h("/")} className="hm-lat-logo"><LogoMarca branco /></Link>
          <nav aria-label="Menu principal">
            {itens.map((g) => g.tipo === "link" ? (
              <Link key={g.link.href} href={h(g.link.href)} className={ehAtual(g.link.href, rota) ? "ativo" : ""}>{icone(g.link.href)}<span>{g.link.rotulo}</span></Link>
            ) : (
              <div key={g.nome} className="ml-lat-grupo">
                <small>{g.nome}</small>
                {g.itens.map((i) => <Link key={i.href} href={i.href} className={ehAtual(i.href, rota) ? "ativo" : ""}>{icone(i.href)}<span>{i.rotulo}</span></Link>)}
              </div>
            ))}
          </nav>
          <div className="hm-lat-rodape">
            {denunciar && <Link href="/denuncie" className="hm-lat-181"><Send size={18} /><span><b>{t("menu.denunciar")}</b><small>{t("ml.anonimoSeguro")}</small></span></Link>}
            <Link href="/busca" className="busca" aria-label={t("menu.buscar")}><Search size={19} /></Link>
            <BotaoTema sempre />
          </div>
        </aside>
        <div className="ml-lat-corpo">
          <main id="conteudo">{children}</main>
          {rodape}
        </div>
        {aviso}
      </div>
    );
  }

  if (layout === "dividida") {
    const lista = planos(itens);
    return (
      <div className={`ml-div${rota === "/" ? " ml-div-inicio" : ""}`}>
        <aside className="ml-div-painel" style={{ ["--banner" as any]: bannerDaHome(c).css }}>
          <Link href={h("/")} className="hm-div-logo"><LogoMarca branco /></Link>
          <div className="hm-div-chamada">
            <span className="eyebrow">{H.chamada || t("home.selo")}</span>
            <h1>{H.titulo ? <TituloDestaque texto={H.titulo} /> : <>{t("home.viuSabe")}<br /><span className="vermelho">{t("home.denuncie")}</span></>}</h1>
            <p>{H.resumo || t("ml.semRastro")}</p>
            <div className="hm-div-acoes">
              {denunciar && <Link href="/denuncie" className="btn btn-red btn-grande"><Send size={22} /><span><b>{t("menu.fazerDenuncia")}</b><small>{t("home.fazerSub")}</small></span></Link>}
              <a href="tel:181" className="btn hm-btn-vidro btn-grande"><Phone size={22} /><span><b>{t("ml.ligue181")}</b><small>{t("ml.gratis24")}</small></span></a>
            </div>
          </div>
          {bannerDaHome(c).credito ? <small className="hm-div-credito">{bannerDaHome(c).credito}</small> : <span />}
        </aside>
        <div className="ml-div-corpo">
          <div className="ml-div-topo">
            <nav aria-label="Menu principal">{lista.map((i) => <Link key={i.href} href={h(i.href)} className={ehAtual(i.href, rota) ? "ativo" : ""}>{i.rotulo}</Link>)}</nav>
            <Link href="/busca" className="busca" aria-label={t("menu.buscar")}><Search size={19} /></Link>
            <BotaoTema sempre />
          </div>
          <main id="conteudo">{children}</main>
          {rodape}
        </div>
        {aviso}
      </div>
    );
  }

  if (layout === "mosaico") {
    const lista = planos(itens);
    return (
      <>
        <header className="ml-mos-topo">
          <div className="container">
            <Link href={h("/")} className="hm-mos-logo"><LogoTopo /></Link>
            <nav aria-label="Menu principal">{lista.map((i) => <Link key={i.href} href={h(i.href)} className={ehAtual(i.href, rota) ? "ativo" : ""}>{i.rotulo}</Link>)}</nav>
            <Link href="/busca" className="busca" aria-label={t("menu.buscar")}><Search size={19} /></Link>
            <BotaoTema sempre />
            {denunciar && <Link href="/denuncie" className="btn btn-red"><Send size={16} /> {t("menu.denunciar")}</Link>}
          </div>
        </header>
        <main id="conteudo">{children}</main>
        {rodape}
        {aviso}
      </>
    );
  }

  // jornal
  const lista = planos(itens);
  const hoje = new Date().toLocaleDateString(IDIOMAS.find((i) => i.id === idioma)?.html || "pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "America/Sao_Paulo" });
  return (
    <>
      <div className="hm-jor-faixa">
        <div className="container">
          <span suppressHydrationWarning>{hoje}</span>
          <span>{t("f.anonima")} · <a href="tel:181">{t("ml.ligue181")}</a></span>
          <Link href="/busca" className="busca" aria-label={t("menu.buscar")}><Search size={17} /></Link>
          <BotaoTema sempre />
        </div>
      </div>
      <header className="hm-jor-cab container">
        <Link href={h("/")} className="hm-jor-logo"><LogoTopo /></Link>
        <p>{t("ml.canal")}</p>
      </header>
      <nav className="hm-jor-menu" aria-label="Menu principal">
        <div className="container">
          {lista.map((i) => <Link key={i.href} href={h(i.href)} className={ehAtual(i.href, rota) ? "ativo" : ""}>{i.rotulo}</Link>)}
          {denunciar && <Link href="/denuncie" className="ml-jor-denunciar">{t("menu.denunciar")} <ChevronRight size={14} /></Link>}
        </div>
      </nav>
      <main id="conteudo" className="ml-jor-conteudo">{children}</main>
      {rodape}
      {aviso}
    </>
  );
}


import Link from "next/link";
import { ChevronRight, Clock, Eye, Lock, Phone, Search, Send, Shield, CheckCircle2 } from "lucide-react";
import { listarNoticias, listarBaralhosAtivos, listarConfiguracao, listarProcurados, listarDesaparecidos, listarRecompensas, listarNaturezasSite, listarPaginasPublicadas } from "@/lib/data";
import HomeDestaques from "@/components/public/HomeDestaques";
import { HomeCompacto, HomeImpacto, HomeInstitucional } from "@/components/home/LayoutsHome";
import { HomeDividida, HomeJornal, HomeLateral, HomeMosaico } from "@/components/home/LayoutsTela";
import { HomeGuiada } from "@/components/home/LayoutGuiada";
import { layoutDe } from "@/lib/layoutsHome";
import { tradutor } from "@/lib/i18nServidor";
import { redirect } from "next/navigation";
import { campanhaAtiva, primeiraPagina } from "@/lib/menuOrdem";
import { bannerDaHome } from "@/lib/paginasFixas";
import { textosHome } from "@/lib/paginasFixas";
import TituloDestaque from "@/components/home/TituloDestaque";

export const revalidate = 300;


// Botão grande em duas linhas (como o do site padrão).
function BotaoGrande({ href, linha1, linha2, icone, classe }: { href: string; linha1: string; linha2: string; icone: React.ReactNode; classe: string }) {
  return (
    <Link href={href} className={`btn btn-grande ${classe}`}>
      {icone}<span><b>{linha1}</b><small>{linha2}</small></span><ChevronRight size={20} aria-hidden />
    </Link>
  );
}

const PASSOS = [
  { titulo: "cl.passo1", texto: "cl.passo1Txt" },
  { titulo: "cl.passo2", texto: "cl.passo2Txt" },
  { titulo: "cl.passo3", texto: "cl.passo3Txt" },
  { titulo: "cl.passo4", texto: "cl.passo4Txt" },
] as const;

// LAYOUT da página inicial (lib/layoutsHome.ts): o do /admin → Modelos e fontes (sem build) ou ?layout= (pré-visualização).
export default async function HomePage({ searchParams }: { searchParams: Promise<{ layout?: string; modelo?: string; previa?: string }> }) {
  const [noticias, baralhos, configuracao, sp, t] = await Promise.all([listarNoticias(), listarBaralhosAtivos(), listarConfiguracao(), searchParams, tradutor()]);
  // PRIMEIRA PÁGINA DO SITE (dono, 02/12/2026 — Configuração → Menu do site): quem abre o endereço do site vai direto para ela.
  // A prévia dos layouts (?layout=, ?modelo=, ?previa=) continua mostrando a página inicial do layout.
  // CAMPANHA (ex.: Carnaval — Páginas → "Campanha" com o período) ativa agora abre o site; acabou, volta sozinho à página de
  // ABERTURA (Configuração → Menu do site). Página dinâmica despublicada não abre: vale o Início.
  if (!sp?.layout && !sp?.modelo && !sp?.previa) {
    const publicadas = await listarPaginasPublicadas();
    const campanha = campanhaAtiva(publicadas);
    const destino = campanha ? `/paginas/${campanha.slug}` : primeiraPagina(configuracao.paginaInicial);
    const slug = destino?.match(/^\/paginas\/([^/]+)$/)?.[1];
    if (destino && (!slug || publicadas.some((p) => p.slug === slug))) redirect(destino);
  }
  // FUNDO DO TOPO (Configuração do site → Página inicial): imagem, cor sólida ou degradê — vale em todos os layouts (`--banner`)
  const topo = bannerDaHome(configuracao);
  const banner = topo.css;
  // textos do topo escritos no /admin (Configuração → Página inicial) — em branco = os padrões abaixo
  const H = textosHome(configuracao, t.idioma);
  const modelo = layoutDe(sp?.layout || sp?.modelo || configuracao.layoutHome);
  if (modelo !== "classico") {
    const [procurados, desaparecidos, recompensas] = modelo !== "institucional" && modelo !== "compacto" && modelo !== "guiada"
      ? await Promise.all([listarProcurados(), listarDesaparecidos(), listarRecompensas()])
      : [[], [], []];
    const dados = { config: configuracao, banner, noticias, baralhos, procurados, desaparecidos, recompensas, idioma: t.idioma };
    if (modelo === "guiada") return <HomeGuiada {...dados} naturezas={await listarNaturezasSite()} />;
    if (modelo === "institucional") return <HomeInstitucional {...dados} />;
    if (modelo === "impacto") return <HomeImpacto {...dados} />;
    if (modelo === "lateral") return <HomeLateral {...dados} />;
    if (modelo === "dividida") return <HomeDividida {...dados} />;
    if (modelo === "mosaico") return <HomeMosaico {...dados} />;
    if (modelo === "jornal") return <HomeJornal {...dados} />;
    return <HomeCompacto {...dados} />;
  }
  const denunciar = configuracao.menuDenuncie !== false;
  return (
    <>
      <section className="hero" id="inicio">
        <div className="hero-bg" style={{ ["--banner" as any]: banner, ["--banner-mobile" as any]: banner }} />
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="eyebrow">{H.chamada || t("home.selo")}</div>
            <h1>{H.titulo ? <TituloDestaque texto={H.titulo} /> : <>{t("home.viuSabe")}<span className="vermelho">{t("home.denuncie")}</span></>}</h1>
            <p>{H.resumo || t("home.texto")}</p>
            <div className="hero-actions">
              {denunciar && <BotaoGrande href="/denuncie" linha1={t("home.fazer")} linha2={t("home.fazerSub")} classe="btn-red" icone={<Send size={28} aria-hidden />} />}
              <BotaoGrande href="/acompanhar" linha1={t("home.acompanhar")} linha2={t("home.acompanharSub")} classe="btn-outline-green" icone={<Search size={28} aria-hidden />} />
            </div>
            <div className="chips">
              <a className="chip" href="tel:181"><span className="chip-ic"><Phone size={18} /></span>{t("home.ligue")}</a>
              <span className="chip"><span className="chip-ic"><Lock size={18} /></span>{t("home.sigilo")}</span>
              <span className="chip"><span className="chip-ic"><Clock size={18} /></span>{t("home.24h")}</span>
            </div>
          </div>
          <div className="hero-numeros">
            <div className="numero"><span className="numero-ic"><Eye size={22} /></span><div><strong>{t("home.anonimo")}</strong><span>{t("home.anonimoTxt")}</span></div></div>
            <div className="numero"><span className="numero-ic"><Shield size={22} /></span><div><strong>{t("home.seguro")}</strong><span>{t("home.seguroTxt")}</span></div></div>
            <div className="numero"><span className="numero-ic"><CheckCircle2 size={22} /></span><div><strong>{t("home.efetivo")}</strong><span>{t("home.efetivoTxt")}</span></div></div>
          </div>
        </div>
        {topo.credito ? <small className="hero-credito">{topo.credito}</small> : null}
      </section>

      <HomeDestaques noticiasIniciais={noticias.slice(0, 3)} baralhosIniciais={baralhos} />

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <div className="eyebrow">{t("cl.comoFunciona")}</div>
              <h2>{t("cl.daInfo")} <span className="destaque">{t("cl.aoResultado")}</span></h2>
            </div>
            <p>{t("cl.daInfoTxt")}</p>
          </div>
          <div className="flow">
            {PASSOS.map((p) => <div className="step" key={p.titulo}><strong>{t(p.titulo)}</strong><p>{t(p.texto)}</p></div>)}
          </div>
        </div>
      </section>

      <section className="section soft">
        <div className="container">
          <div className="cta">
            <div>
              <div className="eyebrow">{t("pag.sobre.chamada")}</div>
              <h2>{t("cl.ctaTitulo")}</h2>
              <p>{t("cl.ctaTxt")}</p>
            </div>
            <div className="cta-acoes">
              {denunciar && <Link href="/denuncie" className="btn btn-red"><Send size={18} /> {t("menu.fazerDenuncia")}</Link>}
              <a href="tel:181" className="btn btn-outline"><Phone size={18} /> {t("rodape.ligar")}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

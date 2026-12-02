// LAYOUT "DENÚNCIA GUIADA" (dono, 02/12/2026 — a proposta de modernização do site do Disque Denúncia, documentacao/modelos-site/
// Sugestao_Layout_Website_Disque_Denuncia_181.pdf, em versão WHITE-LABEL: nomes, grupos e o assistente vêm do banco de cada órgão).
// A pessoa chega à denúncia logo na primeira tela: pela BUSCA, pelos GRUPOS (classes das naturezas do DD360) ou conversando com o
// ASSISTENTE do chat. Moldura = o topo de sempre. Estilos: app/modelos.css (gd-*).
import Link from "next/link";
import {
  AlertTriangle, Baby, BadgeAlert, Bus, Car, ChevronRight, CircleHelp, CloudRain, FileSearch, FileWarning, Flame, Gavel, HeartCrack,
  Landmark, Megaphone, Phone, Pill, Scale, Search, ShieldAlert, Spade, Stethoscope, Target, Trees, UserSearch, Wallet,
} from "lucide-react";
import { BotaoAssistente, BuscaCrime } from "./BuscaCrime";
import { gruposDeNaturezas, type NaturezaSite } from "@/lib/data";
import { assistente, linkNatureza } from "@/lib/acolhimento";
import type { DadosHome } from "./LayoutsHome";
import ComLigacoes from "@/components/public/ComLigacoes";
import { textosHome } from "@/lib/paginasFixas";
import TituloDestaque from "@/components/home/TituloDestaque";
import { nomeNoIdioma, traduzir, type ChaveTexto, type Idioma } from "@/lib/i18n";

const mostra = (v: boolean | undefined) => v !== false;
const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Ícone do grupo pelas palavras da classe (white-label: as classes vêm do DD360 de cada órgão). */
function iconeDoGrupo(classe: string) {
  const c = semAcento(classe);
  const regras: [RegExp, React.ReactNode][] = [
    [/droga|toxic|substanc/, <Pill key="i" size={20} />], [/arma|explosiv/, <Target key="i" size={20} />],
    [/crianca|adolescente|menor/, <Baby key="i" size={20} />], [/sexual|pudor/, <ShieldAlert key="i" size={20} />],
    [/pessoa|vida|homicid/, <HeartCrack key="i" size={20} />], [/patrimonio|golpe|furto|roubo/, <Wallet key="i" size={20} />],
    [/ambiente|animal/, <Trees key="i" size={20} />], [/saude/, <Stethoscope key="i" size={20} />],
    [/funcionario|autoridade|corrupc/, <BadgeAlert key="i" size={20} />], [/administracao da justica|justica/, <Gavel key="i" size={20} />],
    [/administracao|publico/, <Landmark key="i" size={20} />], [/transito/, <Car key="i" size={20} />], [/transporte/, <Bus key="i" size={20} />],
    [/calamidade|enchente/, <CloudRain key="i" size={20} />], [/falsific|adulter/, <FileWarning key="i" size={20} />],
    [/cidadao|consumidor/, <Scale key="i" size={20} />], [/ordem|perturb/, <Megaphone key="i" size={20} />], [/fogo|incend/, <Flame key="i" size={20} />],
  ];
  return regras.find(([r]) => r.test(c))?.[1] ?? <CircleHelp size={20} />;
}

export function HomeGuiada({ config: c, banner, baralhos, naturezas, idioma = "pt" }: DadosHome & { naturezas: NaturezaSite[]; idioma?: Idioma }) {
  const t = (k: ChaveTexto, v?: Record<string, string | number>) => traduzir(idioma, k, v);
  const H = textosHome(c, idioma);
  const a = assistente(c);
  const grupos = gruposDeNaturezas(naturezas).filter((g) => g.classe !== "Outros crimes");
  return (
    <div className="gd">
      <section className="gd-topo" style={{ ["--banner" as any]: banner }}>
        <div className="container gd-topo-in">
          <div className="gd-topo-txt">
            {H.chamada && <div className="eyebrow">{H.chamada}</div>}
            <h1>{H.titulo ? <TituloDestaque texto={H.titulo} /> : <>{t("gd.titulo1")} <span className="vermelho">{t("gd.titulo2")}</span></>}</h1>
            <p>{H.resumo || t("gd.texto")}</p>
            <BuscaCrime naturezas={naturezas} />
            <BotaoAssistente nome={a.nome} imagem={a.acenando} />
            <div className="gd-links">
              <a href="#tipos">{t("gd.verTipos")}</a>
              <a href="#acompanhe">{t("gd.jaTenho")}</a>
              <span><ComLigacoes texto={t("gd.prefereFalar")} negrito /></span>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="gd-mascote" src={a.acenando} alt={a.nome} />
        </div>
      </section>

      <section className="gd-passos container">
        <div><i>1</i><b>{t("gd.passo1")}</b><span>{t("gd.passo1Txt")}</span></div>
        <div><i>2</i><b>{t("gd.passo2")}</b><span>{t("gd.passo2Txt")}</span></div>
        <div><i>3</i><b>{t("gd.passo3")}</b><span>{t("gd.passo3Txt")}</span></div>
      </section>

      {mostra(c.menuDenuncie) && (
        <section className="section gd-tipos" id="tipos">
          <div className="container">
            <div className="gd-titulo"><h2>{t("gd.oQue")}</h2><p>{t("gd.oQueTxt")}</p></div>
            <div className="gd-grupos">
              {grupos.map((g) => (
                <div key={g.classe} className="gd-grupo">
                  <h3><span>{iconeDoGrupo(g.classe)}</span>{nomeNoIdioma(idioma, g.classe, g.classeTr)}</h3>
                  <div className="gd-chips">{g.naturezas.map((n) => <Link key={n.id} href={linkNatureza(n.nome)}>{nomeNoIdioma(idioma, n.nome, n.nomeTr)}</Link>)}</div>
                </div>
              ))}
            </div>
            <div className="gd-outros">
              <div><b>{t("gd.outros")}</b><span>{t("gd.outrosTxt")}</span></div>
              <Link href="/denuncie" className="btn btn-red">{t("menu.fazerDenuncia")}</Link>
            </div>
          </div>
        </section>
      )}

      <section className="section soft" id="acompanhe">
        <div className="container gd-acompanhe">
          <div><h2>{t("gd.acompanhe")}</h2><p>{t("gd.acompanheTxt")}</p></div>
          <form action="/acompanhar" method="get" className="gd-acompanhe-form">
            <label><small>{t("c.protocolo")}</small><input name="protocolo" placeholder="20261202.143205-483" inputMode="numeric" /></label>
            <button type="submit" className="btn btn-blue"><FileSearch size={17} /> {t("gd.consultar")}</button>
          </form>
        </div>
      </section>

      <section className="section">
        <div className="container gd-cartoes">
          {mostra(c.menuBaralhos) && baralhos.map((b) => (
            <Link key={b.id} href={`/baralho/${b.slug}`}><Spade size={22} /><b>{b.nome}</b><span>{t("gd.baralhoTxt")}</span><ChevronRight size={18} /></Link>
          ))}
          {mostra(c.menuProcurados) && <Link href="/procurados"><Search size={22} /><b>{t("menu.procurados")}</b><span>{t("gd.procuradosTxt")}</span><ChevronRight size={18} /></Link>}
          {mostra(c.menuDesaparecidos) && <Link href="/desaparecidos"><UserSearch size={22} /><b>{t("gd.desaparecidos")}</b><span>{t("gd.desaparecidosTxt")}</span><ChevronRight size={18} /></Link>}
        </div>
      </section>

      <section className="gd-emergencia container">
        <AlertTriangle size={20} /> <span><ComLigacoes texto={t("gd.emergencia")} /></span>
      </section>
    </div>
  );
}

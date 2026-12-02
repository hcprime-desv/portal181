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

export function HomeGuiada({ config: c, banner, baralhos, naturezas }: DadosHome & { naturezas: NaturezaSite[] }) {
  const a = assistente(c);
  const grupos = gruposDeNaturezas(naturezas).filter((g) => g.classe !== "Outros crimes");
  return (
    <div className="gd">
      <section className="gd-topo" style={{ ["--banner" as any]: `url('${banner}')` }}>
        <div className="container gd-topo-in">
          <div className="gd-topo-txt">
            <h1>É sigiloso. É anônimo. <span className="vermelho">É seguro.</span></h1>
            <p>Você não precisa se identificar. Conte o que sabe e receba um número de protocolo para acompanhar sua denúncia.</p>
            <BuscaCrime naturezas={naturezas} />
            <BotaoAssistente nome={a.nome} imagem={a.acenando} />
            <div className="gd-links">
              <a href="#tipos">Ver todos os tipos de crime</a>
              <a href="#acompanhe">Já tenho protocolo</a>
              <span>Prefere falar? Ligue <a href="tel:181"><b>181</b></a>, gratuito, 24 horas</span>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="gd-mascote" src={a.acenando} alt={`${a.nome}, o assistente`} />
        </div>
      </section>

      <section className="gd-passos container">
        <div><i>1</i><b>Escolha o tipo de crime</b><span>Pelos grupos abaixo ou pela busca.</span></div>
        <div><i>2</i><b>Responda 4 etapas curtas</b><span>Onde, quando, o que aconteceu e quem está envolvido.</span></div>
        <div><i>3</i><b>Guarde seu protocolo</b><span>Acompanhe e complemente a denúncia, sem se identificar.</span></div>
      </section>

      {mostra(c.menuDenuncie) && (
        <section className="section gd-tipos" id="tipos">
          <div className="container">
            <div className="gd-titulo"><h2>O que você quer denunciar?</h2><p>Escolha o grupo e depois o tipo. Não achou? Use “Outros crimes”.</p></div>
            <div className="gd-grupos">
              {grupos.map((g) => (
                <div key={g.classe} className="gd-grupo">
                  <h3><span>{iconeDoGrupo(g.classe)}</span>{g.classe}</h3>
                  <div className="gd-chips">{g.naturezas.map((n) => <Link key={n.id} href={linkNatureza(n.nome)}>{n.nome}</Link>)}</div>
                </div>
              ))}
            </div>
            <div className="gd-outros">
              <div><b>Outros crimes</b><span>Não encontrou o seu caso na lista? Denuncie aqui.</span></div>
              <Link href="/denuncie" className="btn btn-red">Fazer denúncia</Link>
            </div>
          </div>
        </section>
      )}

      <section className="section soft" id="acompanhe">
        <div className="container gd-acompanhe">
          <div><h2>Acompanhe sua denúncia</h2><p>Use o protocolo que você recebeu. Você também pode acrescentar novas informações, sem se identificar.</p></div>
          <form action="/acompanhar" method="get" className="gd-acompanhe-form">
            <label><small>Protocolo</small><input name="protocolo" placeholder="Ex.: 20261202.143205-483" inputMode="numeric" /></label>
            <button type="submit" className="btn btn-blue"><FileSearch size={17} /> Consultar</button>
          </form>
        </div>
      </section>

      <section className="section">
        <div className="container gd-cartoes">
          {mostra(c.menuBaralhos) && baralhos.map((b) => (
            <Link key={b.id} href={`/baralho/${b.slug}`}><Spade size={22} /><b>{b.nome}</b><span>Viu algum procurado? Informe onde ele está.</span><ChevronRight size={18} /></Link>
          ))}
          {mostra(c.menuProcurados) && <Link href="/procurados"><Search size={22} /><b>Procurados</b><span>Pessoas procuradas pela Justiça.</span><ChevronRight size={18} /></Link>}
          {mostra(c.menuDesaparecidos) && <Link href="/desaparecidos"><UserSearch size={22} /><b>Pessoas desaparecidas</b><span>Tem informação? Ajude a encontrar.</span><ChevronRight size={18} /></Link>}
        </div>
      </section>

      <section className="gd-emergencia container">
        <AlertTriangle size={20} /> <span>Em emergência, não espere: ligue <a href="tel:190">190</a> (Polícia) ou <a href="tel:193">193</a> (Bombeiros). Para denunciar por telefone, <a href="tel:181"><Phone size={14} /> 181</a>.</span>
      </section>
    </div>
  );
}

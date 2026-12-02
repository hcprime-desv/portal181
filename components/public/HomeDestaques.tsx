"use client";

// Faixa de cartões logo abaixo do banner (.faixa-cards/.cards8 do site
// padrão) e as últimas notícias — começam com o dado do servidor (SSR) e
// seguem ao vivo (baralhos e notícias editados no /admin aparecem na hora).
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Megaphone, Search, Send, Spade, Trophy, UserSearch, ScanSearch } from "lucide-react";
import { subscribeNoticias, subscribeBaralhosAtivos } from "@/lib/data";
import { useConfiguracao } from "./AoVivo";
import { useIdioma } from "./Idioma";
import { Card8, CartaoNoticia } from "./Cartoes";
import type { Noticia } from "@/types/conteudo";
import type { Baralho } from "@/types/baralho";

export default function HomeDestaques({ noticiasIniciais, baralhosIniciais }: { noticiasIniciais: Noticia[]; baralhosIniciais: Baralho[] }) {
  const c = useConfiguracao();
  const { t } = useIdioma();
  const [noticias, setNoticias] = useState<Noticia[]>(noticiasIniciais);
  const [baralhos, setBaralhos] = useState<Baralho[]>(baralhosIniciais);

  useEffect(() => subscribeNoticias((n) => setNoticias(n.slice(0, 3))), []);
  useEffect(() => subscribeBaralhosAtivos(setBaralhos), []);

  return (
    <>
      <section className="container faixa-cards">
        <div className="cards8 auto">
          {c.menuDenuncie !== false && <Card8 icone={<Send size={22} />} cor="vermelho" titulo={t("menu.fazerDenuncia")} texto={t("cd.denunciaTxt")} href="/denuncie" saiba={t("menu.denunciar")} />}
          <Card8 icone={<Search size={22} />} cor="azul" titulo={t("home.acompanhar")} texto={t("cd.acompanharTxt")} href="/acompanhar" saiba={t("a.consultar")} />
          {c.menuProcurados !== false && <Card8 icone={<ScanSearch size={22} />} cor="roxo" titulo={t("menu.procurados")} texto={t("cd.procuradosTxt")} href="/procurados" saiba={t("cd.saiba")} />}
          {c.menuDesaparecidos !== false && <Card8 icone={<UserSearch size={22} />} cor="verde" titulo={t("menu.desaparecidos")} texto={t("cd.desaparecidosTxt")} href="/desaparecidos" saiba={t("cd.saiba")} />}
          {c.menuRecompensas !== false && <Card8 icone={<Trophy size={22} />} cor="laranja" titulo={t("menu.recompensas")} texto={t("pag.recompensas.resumo")} href="/recompensas" saiba={t("cd.saiba")} />}
          {c.menuNoticias !== false && <Card8 icone={<Megaphone size={22} />} cor="azul" titulo={t("cd.resultados")} texto={t("cd.resultadosTxt")} href="/noticias" saiba={t("cd.saiba")} />}
          {c.menuBaralhos !== false && baralhos.map((b) => (
            <Card8 key={b.id} icone={<Spade size={22} />} cor="cinza" titulo={b.nome} texto={t("cd.baralhoTxt", { n: b.naipes.length })} href={`/baralho/${b.slug}`} saiba={t("cd.verCartas")} />
          ))}
        </div>
      </section>

      {c.menuNoticias !== false && noticias.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <div>
                <div className="eyebrow">{t("menu.noticias")}</div>
                <h2>{t("cd.ultimas")} <span className="destaque">{t("cd.noticias")}</span></h2>
              </div>
              <Link href="/noticias" className="btn btn-outline">{t("cd.verTodas")} <ArrowRight size={16} /></Link>
            </div>
            <div className="grade-noticias">{noticias.map((n) => <CartaoNoticia key={n.id} n={n} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}

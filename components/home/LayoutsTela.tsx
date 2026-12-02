// PÁGINAS INICIAIS dos layouts de MOLDURA PRÓPRIA (dono, 01/12/2026): Menu lateral, Tela dividida, Mosaico e Jornal. A
// navegação de cada um (barra lateral, painel fixo, topo em pílulas, cabeçalho de jornal) é a MOLDURA do site inteiro —
// components/public/Moldura.tsx —; aqui fica só o CONTEÚDO da página inicial. Estilos em app/modelos.css.
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronRight, FileSearch, Lock, Megaphone, Phone, ScanSearch, Search, Send, Spade, Trophy, UserSearch } from "lucide-react";
import type { DadosHome } from "./LayoutsHome";
import { em } from "@/lib/i18n";
import { textosHome } from "@/lib/paginasFixas";
import TituloDestaque from "@/components/home/TituloDestaque";

const mostra = (v: boolean | undefined) => v !== false;

function Foto({ src, alt, className }: { src?: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img className={className} src={src} alt={alt} loading="lazy" /> : <span className={`hm-sem-foto ${className ?? ""}`}><UserSearch size={30} /></span>;
}

// ═══ MENU LATERAL — painel de aplicativo ═══════════════════════════════════════════════════════════════════════════
export function HomeLateral({ config: c, banner, procurados, desaparecidos, recompensas, noticias, idioma }: DadosHome) {
  const L = em(idioma);
  const H = textosHome(c, idioma); // textos do topo escritos no /admin (Configuração → Página inicial)
  return (
    <div className="hm-lat-conteudo">
      <section className="hm-lat-boasvindas" style={{ ["--banner" as any]: banner }}>
        <div>
          <span className="hm-lat-selo"><Lock size={13} /> {H.chamada || L("Anônimo · Seguro · 24 horas", "Anonymous · Safe · 24 hours", "Anónimo · Seguro · 24 horas")}</span>
          <h1>{H.titulo ? <TituloDestaque texto={H.titulo} /> : <>{L("Viu? Sabe?", "Saw it? Know something?", "¿Lo vio? ¿Lo sabe?")} <span className="vermelho">{L("Denuncie.", "Report it.", "Denúncielo.")}</span></>}</h1>
          <p>{H.resumo || L("Você não precisa se identificar. A informação chega aos órgãos responsáveis.", "You don't need to identify yourself. The information reaches the responsible agencies.", "No necesita identificarse. La información llega a los órganos responsables.")}</p>
          <div className="hm-lat-acoes">
            {mostra(c.menuDenuncie) && <Link href="/denuncie" className="btn btn-red"><Send size={17} /> {L("Fazer denúncia", "Make a report", "Hacer una denuncia")}</Link>}
            <Link href="/acompanhar" className="btn hm-btn-vidro"><Search size={17} /> {L("Acompanhar", "Track", "Seguir")}</Link>
          </div>
        </div>
      </section>

      <div className="hm-lat-kpis">
        {mostra(c.menuProcurados) && <Link href="/procurados" className="hm-lat-kpi"><ScanSearch size={22} /><strong>{procurados.length}</strong><span>{L("procurados", "wanted", "buscados")}</span></Link>}
        {mostra(c.menuDesaparecidos) && <Link href="/desaparecidos" className="hm-lat-kpi"><UserSearch size={22} /><strong>{desaparecidos.length}</strong><span>{L("desaparecidos", "missing", "desaparecidos")}</span></Link>}
        {mostra(c.menuRecompensas) && <Link href="/recompensas" className="hm-lat-kpi"><Trophy size={22} /><strong>{recompensas.length}</strong><span>{L("recompensas", "rewards", "recompensas")}</span></Link>}
        <a href="tel:181" className="hm-lat-kpi"><Phone size={22} /><strong>24h</strong><span>{L("ligue 181", "call 181", "llame al 181")}</span></a>
      </div>

      <div className="hm-lat-duas">
        {mostra(c.menuProcurados) && procurados.length > 0 && (
          <section className="hm-lat-cartao">
            <header><h2>{L("Procurados", "Wanted", "Buscados")}</h2><Link href="/procurados">{L("Ver todos", "See all", "Ver todos")} <ArrowRight size={14} /></Link></header>
            {procurados.slice(0, 5).map((p) => (
              <Link key={p.id} href="/procurados" className="hm-lat-linha">
                <Foto src={p.fotoUrl} alt={p.nome} className="hm-lat-av" />
                <div><b>{p.nome}</b><span>{[p.motivo, p.municipio].filter(Boolean).join(" · ")}</span></div>
                {p.recompensa && <em>{p.recompensa}</em>}
              </Link>
            ))}
          </section>
        )}
        {mostra(c.menuNoticias) && noticias.length > 0 && (
          <section className="hm-lat-cartao">
            <header><h2>{L("Notícias", "News", "Noticias")}</h2><Link href="/noticias">{L("Ver todas", "See all", "Ver todas")} <ArrowRight size={14} /></Link></header>
            {noticias.slice(0, 4).map((n) => (
              <Link key={n.id} href="/noticias" className="hm-lat-linha">
                <Foto src={n.imagemUrl} alt="" className="hm-lat-mini" />
                <div><b>{n.titulo}</b><span>{n.data}</span></div>
              </Link>
            ))}
          </section>
        )}
      </div>

      {mostra(c.menuDesaparecidos) && desaparecidos.length > 0 && (
        <section className="hm-lat-cartao">
          <header><h2>{L("Desaparecidos", "Missing persons", "Desaparecidos")}</h2><Link href="/desaparecidos">{L("Ver todos", "See all", "Ver todos")} <ArrowRight size={14} /></Link></header>
          <div className="hm-lat-fotos">
            {desaparecidos.slice(0, 6).map((p) => (
              <Link key={p.id} href="/desaparecidos"><Foto src={p.fotoUrl} alt={p.nome} /><b>{p.nome}</b><span>{p.municipio}</span></Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// ═══ TELA DIVIDIDA — o lado que rola (a chamada fixa é da moldura) ══════════════════════════════════════════════════
export function HomeDividida({ config: c, baralhos, procurados, noticias, recompensas, idioma }: DadosHome) {
  const L = em(idioma);
  const H = textosHome(c, idioma); // textos do topo escritos no /admin (Configuração → Página inicial)
  const atalhos = [
    { href: "/acompanhar", rotulo: L("Acompanhar denúncia", "Track a report", "Seguir una denuncia"), icone: <FileSearch size={16} /> },
    mostra(c.menuProcurados) && { href: "/procurados", rotulo: L("Procurados", "Wanted", "Buscados"), icone: <ScanSearch size={16} /> },
    mostra(c.menuDesaparecidos) && { href: "/desaparecidos", rotulo: L("Desaparecidos", "Missing persons", "Desaparecidos"), icone: <UserSearch size={16} /> },
    mostra(c.menuRecompensas) && { href: "/recompensas", rotulo: L("Recompensas", "Rewards", "Recompensas"), icone: <Trophy size={16} /> },
    ...(mostra(c.menuBaralhos) ? baralhos.map((b) => ({ href: `/baralho/${b.slug}`, rotulo: b.nome, icone: <Spade size={16} /> })) : []),
    mostra(c.menuNoticias) && { href: "/noticias", rotulo: L("Notícias", "News", "Noticias"), icone: <Megaphone size={16} /> },
    { href: "/sobre", rotulo: L("Como funciona", "How it works", "Cómo funciona"), icone: <BookOpen size={16} /> },
  ].filter(Boolean) as { href: string; rotulo: string; icone: React.ReactNode }[];
  return (
    <div className="hm-div-rolagem">
      <section className="hm-div-bloco">
        <h2>{L("O que você procura?", "What are you looking for?", "¿Qué busca?")}</h2>
        <div className="hm-div-atalhos">
          {atalhos.map((i) => <Link key={i.href + i.rotulo} href={i.href}><span>{i.icone}</span>{i.rotulo}<ChevronRight size={16} /></Link>)}
        </div>
      </section>
      {mostra(c.menuProcurados) && procurados.length > 0 && (
        <section className="hm-div-bloco">
          <div className="hm-div-titulo"><h2>{L("Procurados", "Wanted", "Buscados")}</h2><Link href="/procurados">{L("Ver todos", "See all", "Ver todos")} <ArrowRight size={14} /></Link></div>
          <div className="hm-div-pessoas">
            {procurados.slice(0, 6).map((p) => (
              <Link key={p.id} href="/procurados"><Foto src={p.fotoUrl} alt={p.nome} /><b>{p.nome}</b>{p.recompensa ? <em>{p.recompensa}</em> : <span>{p.motivo}</span>}</Link>
            ))}
          </div>
        </section>
      )}
      {mostra(c.menuRecompensas) && recompensas[0] && (
        <section className="hm-div-bloco hm-div-destaque">
          <Trophy size={30} /><div><small>{L("Recompensa", "Reward", "Recompensa")}</small><b>{recompensas[0].valor}</b><span>{recompensas[0].titulo}</span></div>
          <Link href="/recompensas" className="btn btn-outline">{L("Ver", "See", "Ver")} <ArrowRight size={15} /></Link>
        </section>
      )}
      {mostra(c.menuNoticias) && noticias.length > 0 && (
        <section className="hm-div-bloco">
          <div className="hm-div-titulo"><h2>{L("Notícias", "News", "Noticias")}</h2><Link href="/noticias">{L("Ver todas", "See all", "Ver todas")} <ArrowRight size={14} /></Link></div>
          {noticias.slice(0, 4).map((n) => (
            <Link key={n.id} href="/noticias" className="hm-div-noticia"><time>{n.data}</time><b>{n.titulo}</b></Link>
          ))}
        </section>
      )}
    </div>
  );
}

// ═══ MOSAICO — blocos de tamanhos diferentes (bento) ═══════════════════════════════════════════════════════════════
export function HomeMosaico({ config: c, banner, baralhos, procurados, desaparecidos, recompensas, noticias, idioma }: DadosHome) {
  const L = em(idioma);
  const H = textosHome(c, idioma); // textos do topo escritos no /admin (Configuração → Página inicial)
  const p = procurados[0]; const d = desaparecidos[0]; const n = noticias[0];
  return (
    <div className="hm-mos">
      <div className="container hm-mos-grade">
        <Link href={mostra(c.menuDenuncie) ? "/denuncie" : "/acompanhar"} className="hm-mos-b hm-mos-principal" style={{ ["--banner" as any]: banner }}>
          <span className="hm-mos-tag"><Lock size={13} /> {H.chamada || L("anônimo e seguro", "anonymous and safe", "anónimo y seguro")}</span>
          <h1>{H.titulo ? <TituloDestaque texto={H.titulo} /> : <>{L("Viu? Sabe?", "Saw it? Know something?", "¿Lo vio? ¿Lo sabe?")}<br /><span className="vermelho">{L("Denuncie.", "Report it.", "Denúncielo.")}</span></>}</h1>
          <span className="hm-mos-seta">{L("Fazer denúncia", "Make a report", "Hacer una denuncia")} <ArrowRight size={20} /></span>
        </Link>
        <a href="tel:181" className="hm-mos-b hm-mos-181"><Phone size={26} /><strong>181</strong><span>{L("Ligação grátis, 24 horas", "Free call, 24 hours", "Llamada gratis, 24 horas")}</span></a>
        <Link href="/acompanhar" className="hm-mos-b hm-mos-acomp"><FileSearch size={26} /><b>{L("Acompanhar denúncia", "Track a report", "Seguir una denuncia")}</b><span>{L("Protocolo + código", "With your report number", "Con el protocolo")}</span></Link>
        {p && mostra(c.menuProcurados) && (
          <Link href="/procurados" className="hm-mos-b hm-mos-foto">
            <Foto src={p.fotoUrl} alt={p.nome} />
            <div><small>{L("Procurado", "Wanted", "Buscado")}</small><b>{p.nome}</b>{p.recompensa && <em>{p.recompensa}</em>}</div>
          </Link>
        )}
        <div className="hm-mos-b hm-mos-numeros">
          {mostra(c.menuProcurados) && <Link href="/procurados"><strong>{procurados.length}</strong><span>{L("procurados", "wanted", "buscados")}</span></Link>}
          {mostra(c.menuDesaparecidos) && <Link href="/desaparecidos"><strong>{desaparecidos.length}</strong><span>{L("desaparecidos", "missing", "desaparecidos")}</span></Link>}
          {mostra(c.menuRecompensas) && <Link href="/recompensas"><strong>{recompensas.length}</strong><span>{L("recompensas", "rewards", "recompensas")}</span></Link>}
        </div>
        {n && mostra(c.menuNoticias) && (
          <Link href="/noticias" className="hm-mos-b hm-mos-noticia" style={n.imagemUrl ? ({ ["--img" as any]: `url('${n.imagemUrl}')` }) : undefined}>
            <small>{L("Notícia", "News", "Noticia")} · {n.data}</small><b>{n.titulo}</b>
          </Link>
        )}
        {d && mostra(c.menuDesaparecidos) && (
          <Link href="/desaparecidos" className="hm-mos-b hm-mos-foto hm-mos-desap">
            <Foto src={d.fotoUrl} alt={d.nome} />
            <div><small>{L("Desaparecido", "Missing", "Desaparecido")}</small><b>{d.nome}</b><span>{d.municipio}</span></div>
          </Link>
        )}
        {baralhos.length > 0 && mostra(c.menuBaralhos) && (
          <Link href={`/baralho/${baralhos[0].slug}`} className="hm-mos-b hm-mos-baralho"><Spade size={30} /><b>{baralhos[0].nome}</b><span>{L("Procurados por naipe", "Wanted, by suit", "Buscados por palo")}</span></Link>
        )}
        <Link href="/sobre" className="hm-mos-b hm-mos-sobre"><BookOpen size={24} /><b>{L("Como funciona", "How it works", "Cómo funciona")}</b><span>{L("Do relato ao resultado, sem identificação", "From report to results, with no identification", "Del relato al resultado, sin identificación")}</span></Link>
        {noticias.slice(1, 3).map((x) => (
          <Link key={x.id} href="/noticias" className="hm-mos-b hm-mos-texto"><small>{x.data}</small><b>{x.titulo}</b></Link>
        ))}
      </div>
    </div>
  );
}

// ═══ JORNAL — manchete, colunas e coluna lateral (o cabeçalho de jornal é da moldura) ═══════════════════════════════
export function HomeJornal({ config: c, procurados, desaparecidos, recompensas, noticias, idioma }: DadosHome) {
  const L = em(idioma);
  const H = textosHome(c, idioma); // textos do topo escritos no /admin (Configuração → Página inicial)
  const [manchete, ...outras] = noticias;
  return (
    <div className="container hm-jor-corpo">
      <div className="hm-jor-principal">
        {manchete && (
          <Link href="/noticias" className="hm-jor-manchete">
            <Foto src={manchete.imagemUrl} alt="" />
            <small>{L("Resultado", "Result", "Resultado")} · {manchete.data}</small>
            <h1>{manchete.titulo}</h1>
            {manchete.resumo && <p>{manchete.resumo}</p>}
          </Link>
        )}
        <div className="hm-jor-colunas">
          {outras.slice(0, 4).map((n) => (
            <Link key={n.id} href="/noticias" className="hm-jor-materia">
              <Foto src={n.imagemUrl} alt="" />
              <small>{n.data}</small><b>{n.titulo}</b>{n.resumo && <span>{n.resumo}</span>}
            </Link>
          ))}
        </div>
        {mostra(c.menuDesaparecidos) && desaparecidos.length > 0 && (
          <section className="hm-jor-secao">
            <h2><span>{L("Desaparecidos", "Missing persons", "Desaparecidos")}</span></h2>
            <div className="hm-jor-pessoas">
              {desaparecidos.slice(0, 4).map((p) => (
                <Link key={p.id} href="/desaparecidos"><Foto src={p.fotoUrl} alt={p.nome} /><b>{p.nome}</b><span>{[p.idade ? `${p.idade} ${L("anos", "years old", "años")}` : "", p.municipio].filter(Boolean).join(" · ")}</span></Link>
              ))}
            </div>
          </section>
        )}
      </div>
      <aside className="hm-jor-lateral">
        <div className="hm-jor-caixa hm-jor-denuncie">
          <h3>{L("Viu? Sabe? Denuncie.", "Saw it? Know something? Report it.", "¿Lo vio? ¿Lo sabe? Denúncielo.")}</h3>
          <p>{L("Anônimo, seguro e gratuito. Você não precisa se identificar.", "Anonymous, safe and free. You don't need to identify yourself.", "Anónimo, seguro y gratuito. No necesita identificarse.")}</p>
          {mostra(c.menuDenuncie) && <Link href="/denuncie" className="btn btn-red"><Send size={16} /> {L("Fazer denúncia", "Make a report", "Hacer una denuncia")}</Link>}
          <Link href="/acompanhar" className="btn btn-outline"><Search size={16} /> {L("Acompanhar", "Track", "Seguir")}</Link>
        </div>
        {mostra(c.menuProcurados) && procurados.length > 0 && (
          <div className="hm-jor-caixa">
            <h2><span>{L("Procurados", "Wanted", "Buscados")}</span></h2>
            {procurados.slice(0, 5).map((p, k) => (
              <Link key={p.id} href="/procurados" className="hm-jor-item"><i>{k + 1}</i><Foto src={p.fotoUrl} alt={p.nome} /><div><b>{p.nome}</b><span>{p.motivo}</span></div></Link>
            ))}
            <Link href="/procurados" className="hm-jor-mais">{L("Todos os procurados", "All wanted", "Todos los buscados")} <ArrowRight size={14} /></Link>
          </div>
        )}
        {mostra(c.menuRecompensas) && recompensas.length > 0 && (
          <div className="hm-jor-caixa">
            <h2><span>{L("Recompensas", "Rewards", "Recompensas")}</span></h2>
            {recompensas.slice(0, 3).map((r) => <Link key={r.id} href="/recompensas" className="hm-jor-recomp"><b>{r.valor}</b><span>{r.titulo}</span></Link>)}
          </div>
        )}
      </aside>
    </div>
  );
}

// LAYOUTS da página inicial (dono, 01/12/2026 — lib/layoutsHome.ts): Institucional, Impacto e Compacto. O Clássico é o de
// sempre (app/(public)/page.tsx). Tudo do servidor (SEO); o conteúdo vem do /admin (procurados, desaparecidos,
// recompensas, notícias, baralhos e a Configuração). Estilos em app/modelos.css.
import Link from "next/link";
import {
  ArrowRight, BookOpen, CheckCircle2, ChevronRight, Clock, Eye, FileSearch, HelpCircle, Lock, Mail, Megaphone, MessageCircle, Phone,
  ScanSearch, Search, Send, Shield, Spade, Trophy, UserSearch,
} from "lucide-react";
import type { Configuracao, Desaparecido, Noticia, Procurado, Recompensa } from "@/types/conteudo";
import type { Baralho } from "@/types/baralho";

export type DadosHome = {
  config: Configuracao; banner: string; noticias: Noticia[]; baralhos: Baralho[];
  procurados: Procurado[]; desaparecidos: Desaparecido[]; recompensas: Recompensa[];
};

const mostra = (v: boolean | undefined) => v !== false;
const nomeOrgao = (c: Configuracao) => c.nomeOrgao || "Disque Denúncia";

function Foto({ src, alt }: { src?: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} loading="lazy" /> : <span className="hm-sem-foto"><UserSearch size={34} /></span>;
}

// ═══ INSTITUCIONAL — cara de governo ═══════════════════════════════════════════════════════════════════════════════
export function HomeInstitucional({ config: c, banner, noticias, baralhos }: DadosHome) {
  const servicos = [
    mostra(c.menuDenuncie) && { href: "/denuncie", icone: <Send size={26} />, titulo: "Fazer denúncia", texto: "Anônima e segura, em poucos minutos." },
    { href: "/acompanhar", icone: <FileSearch size={26} />, titulo: "Acompanhar denúncia", texto: "Consulte com o protocolo e o código." },
    mostra(c.menuProcurados) && { href: "/procurados", icone: <ScanSearch size={26} />, titulo: "Procurados", texto: "Pessoas procuradas pela Justiça." },
    mostra(c.menuDesaparecidos) && { href: "/desaparecidos", icone: <UserSearch size={26} />, titulo: "Desaparecidos", texto: "Ajude a localizar pessoas." },
    mostra(c.menuRecompensas) && { href: "/recompensas", icone: <Trophy size={26} />, titulo: "Recompensas", texto: "Casos com recompensa divulgada." },
    ...(mostra(c.menuBaralhos) ? baralhos.map((b) => ({ href: `/baralho/${b.slug}`, icone: <Spade size={26} />, titulo: b.nome, texto: "Procurados por naipe." })) : []),
    mostra(c.menuNoticias) && { href: "/noticias", icone: <Megaphone size={26} />, titulo: "Notícias e resultados", texto: "O que a população ajudou a resolver." },
    { href: "/sobre", icone: <HelpCircle size={26} />, titulo: "Como funciona", texto: "Perguntas frequentes e sigilo." },
  ].filter(Boolean) as { href: string; icone: React.ReactNode; titulo: string; texto: string }[];
  return (
    <div className="hm-inst">
      <div className="hm-inst-faixa"><div className="container"><Shield size={15} /> <b>{nomeOrgao(c)}</b> · Canal oficial de denúncia anônima<span className="hm-inst-faixa-dir"><Phone size={14} /> Ligue <b>181</b> — gratuito, 24 horas</span></div></div>

      <section className="hm-inst-topo" style={{ ["--banner" as any]: `url('${banner}')` }}>
        <div className="container hm-inst-topo-in">
          <div>
            <div className="eyebrow">Segurança pública · Participação do cidadão</div>
            <h1>Disque Denúncia 181</h1>
            <p>O Disque Denúncia é o canal oficial para o cidadão informar, de forma <b>anônima</b>, crimes e situações de risco. A informação é analisada pela central e encaminhada aos órgãos responsáveis. <b>Você não precisa se identificar.</b></p>
            <div className="hm-inst-acoes">
              {mostra(c.menuDenuncie) && <Link href="/denuncie" className="btn btn-red"><Send size={18} /> Fazer denúncia</Link>}
              <Link href="/acompanhar" className="btn btn-outline"><Search size={18} /> Acompanhar protocolo</Link>
            </div>
          </div>
          <aside className="hm-inst-rapido">
            <h3>Acesso rápido</h3>
            {servicos.slice(0, 6).map((s) => <Link key={s.href} href={s.href}>{s.titulo}<ChevronRight size={16} /></Link>)}
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="hm-inst-titulo"><h2>Serviços</h2><p>Escolha o que você precisa.</p></div>
          <div className="hm-inst-servicos">
            {servicos.map((s) => (
              <Link key={s.href + s.titulo} href={s.href} className="hm-inst-servico"><span className="hm-inst-ic">{s.icone}</span><b>{s.titulo}</b><span>{s.texto}</span></Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section soft">
        <div className="container hm-inst-sobre">
          <div>
            <div className="eyebrow">Sobre o programa</div>
            <h2>Sua informação ajuda a proteger a comunidade</h2>
            <p>O 181 recebe denúncias pelo telefone, pelo site, pelo chat e pelo WhatsApp. Cada relato vira um protocolo, é analisado por uma equipe treinada e encaminhado ao órgão competente — Polícia Civil, Polícia Militar, Corpo de Bombeiros, órgãos ambientais e outros.</p>
            <p>A identidade de quem denuncia <b>nunca é pedida nem registrada</b>. O protocolo e o código de segurança permitem acompanhar o andamento e enviar novas informações sem se identificar.</p>
          </div>
          <ul className="hm-inst-garantias">
            <li><Lock size={20} /><div><b>Sigilo garantido</b><span>Não pedimos nome, documento ou telefone.</span></div></li>
            <li><Clock size={20} /><div><b>24 horas</b><span>A central recebe denúncias todos os dias.</span></div></li>
            <li><CheckCircle2 size={20} /><div><b>Encaminhamento</b><span>A informação chega aos órgãos responsáveis.</span></div></li>
            <li><Eye size={20} /><div><b>Acompanhamento</b><span>Consulte o andamento pelo protocolo.</span></div></li>
          </ul>
        </div>
      </section>

      {mostra(c.menuNoticias) && noticias.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="hm-inst-titulo"><h2>Notícias e resultados</h2><Link href="/noticias">Ver todas <ArrowRight size={15} /></Link></div>
            <ul className="hm-inst-noticias">
              {noticias.slice(0, 5).map((n) => (
                <li key={n.id}><time>{n.data}</time><Link href="/noticias"><b>{n.titulo}</b>{n.resumo && <span>{n.resumo}</span>}</Link></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section soft">
        <div className="container">
          <div className="hm-inst-titulo"><h2>Canais de atendimento</h2><p>Escolha o canal mais fácil para você. Em todos, a denúncia é anônima.</p></div>
          <div className="hm-inst-canais">
            <a href="tel:181"><Phone size={22} /><b>Telefone 181</b><span>Gratuito, 24 horas</span></a>
            {mostra(c.menuDenuncie) && <Link href="/denuncie"><Send size={22} /><b>Formulário do site</b><span>Com fotos e localização</span></Link>}
            <span className="hm-inst-canal"><MessageCircle size={22} /><b>Chat do site</b><span>No botão do canto da tela</span></span>
            {c.email && <a href={`mailto:${c.email}`}><Mail size={22} /><b>E-mail</b><span>{c.email}</span></a>}
          </div>
        </div>
      </section>
    </div>
  );
}

// ═══ IMPACTO — banner de tela cheia, números e procurados em destaque ═══════════════════════════════════════════════
export function HomeImpacto({ config: c, banner, procurados, desaparecidos, recompensas, noticias }: DadosHome) {
  const comRecompensa = procurados.filter((p) => p.recompensa);
  return (
    <div className="hm-imp">
      <section className="hm-imp-topo" style={{ ["--banner" as any]: `url('${banner}')` }}>
        <div className="container hm-imp-topo-in">
          <div className="eyebrow">Canal seguro e sigiloso</div>
          <h1>Viu? Sabe?<br /><span className="vermelho">Denuncie.</span></h1>
          <p>Sua informação pode salvar vidas. Anônimo, seguro e gratuito — 24 horas.</p>
          <div className="hm-imp-acoes">
            {mostra(c.menuDenuncie) && <Link href="/denuncie" className="btn btn-red btn-grande"><Send size={24} /><span><b>Denunciar agora</b><small>anônimo e seguro</small></span></Link>}
            <a href="tel:181" className="btn btn-outline btn-grande"><Phone size={24} /><span><b>Ligue 181</b><small>grátis, 24 horas</small></span></a>
          </div>
          <div className="hm-imp-numeros">
            {mostra(c.menuProcurados) && <Link href="/procurados"><strong>{procurados.length}</strong><span>procurados</span></Link>}
            {mostra(c.menuDesaparecidos) && <Link href="/desaparecidos"><strong>{desaparecidos.length}</strong><span>desaparecidos</span></Link>}
            {mostra(c.menuRecompensas) && <Link href="/recompensas"><strong>{recompensas.length}</strong><span>recompensas</span></Link>}
            <span><strong>24h</strong><span>atendimento</span></span>
          </div>
        </div>
      </section>

      {mostra(c.menuProcurados) && procurados.length > 0 && (
        <section className="section hm-imp-faixa">
          <div className="container">
            <div className="hm-imp-titulo"><div><div className="eyebrow">Ajude a localizar</div><h2>Procurados pela Justiça</h2></div><Link href="/procurados" className="btn btn-outline">Ver todos <ArrowRight size={16} /></Link></div>
            <div className="hm-imp-pessoas">
              {procurados.slice(0, 8).map((p) => (
                <Link key={p.id} href="/procurados" className="hm-imp-pessoa">
                  <Foto src={p.fotoUrl} alt={p.nome} />
                  <div><b>{p.nome}</b><span>{[p.motivo, p.municipio].filter(Boolean).join(" · ")}</span>{p.recompensa && <em><Trophy size={13} /> {p.recompensa}</em>}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {mostra(c.menuRecompensas) && (recompensas.length > 0 || comRecompensa.length > 0) && (
        <section className="section hm-imp-recompensa">
          <div className="container hm-imp-recompensa-in">
            <div><Trophy size={40} /><div><div className="eyebrow">Informação que vale</div><h2>{recompensas[0]?.valor || comRecompensa[0]?.recompensa}</h2><p>{recompensas[0]?.descricao || `Informações que levem à captura de ${comRecompensa[0]?.nome}.`}</p></div></div>
            <Link href="/recompensas" className="btn btn-red">Ver recompensas <ArrowRight size={16} /></Link>
          </div>
        </section>
      )}

      {mostra(c.menuDesaparecidos) && desaparecidos.length > 0 && (
        <section className="section hm-imp-faixa">
          <div className="container">
            <div className="hm-imp-titulo"><div><div className="eyebrow">Ajude uma família</div><h2>Pessoas desaparecidas</h2></div><Link href="/desaparecidos" className="btn btn-outline">Ver todas <ArrowRight size={16} /></Link></div>
            <div className="hm-imp-pessoas">
              {desaparecidos.slice(0, 8).map((p) => (
                <Link key={p.id} href="/desaparecidos" className="hm-imp-pessoa">
                  <Foto src={p.fotoUrl} alt={p.nome} />
                  <div><b>{p.nome}</b><span>{[p.idade ? `${p.idade} anos` : "", p.municipio].filter(Boolean).join(" · ")}</span>{p.dataDesaparecimento && <span>Desde {p.dataDesaparecimento}</span>}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {mostra(c.menuNoticias) && noticias.length > 0 && (
        <section className="section soft">
          <div className="container">
            <div className="hm-imp-titulo"><div><div className="eyebrow">Resultados</div><h2>A população ajudou</h2></div><Link href="/noticias" className="btn btn-outline">Todas as notícias <ArrowRight size={16} /></Link></div>
            <div className="hm-imp-noticias">
              {noticias.slice(0, 3).map((n) => (
                <Link key={n.id} href="/noticias" className="hm-imp-noticia" style={n.imagemUrl ? ({ ["--img" as any]: `url('${n.imagemUrl}')` }) : undefined}>
                  <time>{n.data}</time><b>{n.titulo}</b>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

// ═══ COMPACTO — direto, pensado para o celular ═══════════════════════════════════════════════════════════════════
export function HomeCompacto({ config: c, noticias, baralhos }: DadosHome) {
  const atalhos = [
    mostra(c.menuProcurados) && { href: "/procurados", icone: <ScanSearch size={22} />, titulo: "Procurados" },
    mostra(c.menuDesaparecidos) && { href: "/desaparecidos", icone: <UserSearch size={22} />, titulo: "Desaparecidos" },
    mostra(c.menuRecompensas) && { href: "/recompensas", icone: <Trophy size={22} />, titulo: "Recompensas" },
    ...(mostra(c.menuBaralhos) ? baralhos.map((b) => ({ href: `/baralho/${b.slug}`, icone: <Spade size={22} />, titulo: b.nome })) : []),
    mostra(c.menuNoticias) && { href: "/noticias", icone: <Megaphone size={22} />, titulo: "Notícias e resultados" },
    { href: "/sobre", icone: <BookOpen size={22} />, titulo: "Como funciona o 181" },
  ].filter(Boolean) as { href: string; icone: React.ReactNode; titulo: string }[];
  return (
    <div className="hm-cmp">
      <div className="hm-cmp-col">
        <section className="hm-cmp-topo">
          <div className="hm-cmp-selo"><Lock size={14} /> Anônimo · Seguro · 24 horas</div>
          <h1>Viu? Sabe? <span className="vermelho">Denuncie.</span></h1>
          <p>Você não precisa se identificar.</p>
        </section>
        <div className="hm-cmp-botoes">
          {mostra(c.menuDenuncie) && <Link href="/denuncie" className="hm-cmp-botao vermelho"><Send size={24} /><span><b>Fazer denúncia</b><small>pelo site, em poucos minutos</small></span><ChevronRight size={20} /></Link>}
          <a href="tel:181" className="hm-cmp-botao"><Phone size={24} /><span><b>Ligar 181</b><small>gratuito, 24 horas</small></span><ChevronRight size={20} /></a>
          <Link href="/acompanhar" className="hm-cmp-botao"><Search size={24} /><span><b>Acompanhar</b><small>com o protocolo</small></span><ChevronRight size={20} /></Link>
        </div>
        <nav className="hm-cmp-lista" aria-label="Atalhos">
          {atalhos.map((a) => <Link key={a.href + a.titulo} href={a.href}><span className="hm-cmp-ic">{a.icone}</span>{a.titulo}<ChevronRight size={18} /></Link>)}
        </nav>
        {mostra(c.menuNoticias) && noticias.length > 0 && (
          <section className="hm-cmp-noticias">
            <h2>Últimas notícias</h2>
            {noticias.slice(0, 3).map((n) => (
              <Link key={n.id} href="/noticias" className="hm-cmp-noticia">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {n.imagemUrl ? <img src={n.imagemUrl} alt="" loading="lazy" /> : <span className="hm-cmp-ic"><Megaphone size={20} /></span>}
                <div><b>{n.titulo}</b><time>{n.data}</time></div>
              </Link>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

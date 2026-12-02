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
import { em, type Idioma } from "@/lib/i18n";
import { textosHome } from "@/lib/paginasFixas";
import TituloDestaque from "@/components/home/TituloDestaque";

export type DadosHome = {
  /** o fundo do topo já em CSS (url(...) ou linear-gradient(...)) — lib/paginasFixas.ts bannerDaHome */
  config: Configuracao; banner: string; noticias: Noticia[]; baralhos: Baralho[];
  procurados: Procurado[]; desaparecidos: Desaparecido[]; recompensas: Recompensa[];
  /** idioma da página (lib/i18n.ts); sem ele, português */
  idioma?: Idioma;
};

const mostra = (v: boolean | undefined) => v !== false;
const nomeOrgao = (c: Configuracao) => c.nomeOrgao || "Disque Denúncia";

function Foto({ src, alt }: { src?: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} loading="lazy" /> : <span className="hm-sem-foto"><UserSearch size={34} /></span>;
}

// ═══ INSTITUCIONAL — cara de governo ═══════════════════════════════════════════════════════════════════════════════
export function HomeInstitucional({ config: c, banner, noticias, baralhos, idioma }: DadosHome) {
  const L = em(idioma);
  const H = textosHome(c, idioma); // textos do topo escritos no /admin (Configuração → Página inicial)
  const servicos = [
    mostra(c.menuDenuncie) && { href: "/denuncie", icone: <Send size={26} />, titulo: L("Fazer denúncia", "Make a report", "Hacer una denuncia"), texto: L("Anônima e segura, em poucos minutos.", "Anonymous and safe, in a few minutes.", "Anónima y segura, en pocos minutos.") },
    { href: "/acompanhar", icone: <FileSearch size={26} />, titulo: L("Acompanhar denúncia", "Track a report", "Seguir una denuncia"), texto: L("Consulte com o protocolo e o código.", "Check it with your report number.", "Consulte con el número de protocolo.") },
    mostra(c.menuProcurados) && { href: "/procurados", icone: <ScanSearch size={26} />, titulo: L("Procurados", "Wanted", "Buscados"), texto: L("Pessoas procuradas pela Justiça.", "People wanted by the courts.", "Personas buscadas por la Justicia.") },
    mostra(c.menuDesaparecidos) && { href: "/desaparecidos", icone: <UserSearch size={26} />, titulo: L("Desaparecidos", "Missing persons", "Desaparecidos"), texto: L("Ajude a localizar pessoas.", "Help find people.", "Ayude a localizar personas.") },
    mostra(c.menuRecompensas) && { href: "/recompensas", icone: <Trophy size={26} />, titulo: L("Recompensas", "Rewards", "Recompensas"), texto: L("Casos com recompensa divulgada.", "Cases with announced rewards.", "Casos con recompensa divulgada.") },
    ...(mostra(c.menuBaralhos) ? baralhos.map((b) => ({ href: `/baralho/${b.slug}`, icone: <Spade size={26} />, titulo: b.nome, texto: L("Procurados por naipe.", "Wanted, by suit.", "Buscados por palo.") })) : []),
    mostra(c.menuNoticias) && { href: "/noticias", icone: <Megaphone size={26} />, titulo: L("Notícias e resultados", "News and results", "Noticias y resultados"), texto: L("O que a população ajudou a resolver.", "What the public helped solve.", "Lo que la población ayudó a resolver.") },
    { href: "/sobre", icone: <HelpCircle size={26} />, titulo: L("Como funciona", "How it works", "Cómo funciona"), texto: L("Perguntas frequentes e sigilo.", "FAQ and confidentiality.", "Preguntas frecuentes y confidencialidad.") },
  ].filter(Boolean) as { href: string; icone: React.ReactNode; titulo: string; texto: string }[];
  return (
    <div className="hm-inst">
      <div className="hm-inst-faixa"><div className="container"><Shield size={15} /> <b>{nomeOrgao(c)}</b> · {L("Canal oficial de denúncia anônima", "Official anonymous reporting channel", "Canal oficial de denuncia anónima")}<span className="hm-inst-faixa-dir"><Phone size={14} /> {L("Ligue", "Call", "Llame al")} <b>181</b> — {L("gratuito, 24 horas", "free, 24 hours", "gratis, 24 horas")}</span></div></div>

      <section className="hm-inst-topo" style={{ ["--banner" as any]: banner }}>
        <div className="container hm-inst-topo-in">
          <div>
            <div className="eyebrow">{H.chamada || L("Segurança pública · Participação do cidadão", "Public security · Citizen participation", "Seguridad pública · Participación ciudadana")}</div>
            <h1>{H.titulo ? <TituloDestaque texto={H.titulo} /> : <>Disque Denúncia 181</>}</h1>
            <p>{H.resumo || L("O Disque Denúncia é o canal oficial para o cidadão informar, de forma anônima, crimes e situações de risco. A informação é analisada pela central e encaminhada aos órgãos responsáveis.", "Crime Stoppers 181 is the official channel for citizens to report crimes and risky situations anonymously. The information is analyzed by the center and forwarded to the responsible agencies.", "El Disque Denuncia es el canal oficial para que el ciudadano informe, de forma anónima, delitos y situaciones de riesgo. La información es analizada por la central y remitida a los órganos responsables.")} <b>{L("Você não precisa se identificar.", "You don't need to identify yourself.", "No necesita identificarse.")}</b></p>
            <div className="hm-inst-acoes">
              {mostra(c.menuDenuncie) && <Link href="/denuncie" className="btn btn-red"><Send size={18} /> {L("Fazer denúncia", "Make a report", "Hacer una denuncia")}</Link>}
              <Link href="/acompanhar" className="btn btn-outline"><Search size={18} /> {L("Acompanhar protocolo", "Track your report", "Seguir el protocolo")}</Link>
            </div>
          </div>
          <aside className="hm-inst-rapido">
            <h3>{L("Acesso rápido", "Quick access", "Acceso rápido")}</h3>
            {servicos.slice(0, 6).map((s) => <Link key={s.href} href={s.href}>{s.titulo}<ChevronRight size={16} /></Link>)}
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="hm-inst-titulo"><h2>{L("Serviços", "Services", "Servicios")}</h2><p>{L("Escolha o que você precisa.", "Choose what you need.", "Elija lo que necesita.")}</p></div>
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
            <div className="eyebrow">{L("Sobre o programa", "About the program", "Sobre el programa")}</div>
            <h2>{L("Sua informação ajuda a proteger a comunidade", "Your information helps protect the community", "Su información ayuda a proteger a la comunidad")}</h2>
            <p>{L("O 181 recebe denúncias pelo telefone, pelo site, pelo chat e pelo WhatsApp. Cada relato vira um protocolo, é analisado por uma equipe treinada e encaminhado ao órgão competente — Polícia Civil, Polícia Militar, Corpo de Bombeiros, órgãos ambientais e outros.", "181 receives reports by phone, website, chat and WhatsApp. Each report gets a number, is analyzed by a trained team and forwarded to the competent agency — Civil Police, Military Police, Fire Department, environmental agencies and others.", "El 181 recibe denuncias por teléfono, por el sitio, por el chat y por WhatsApp. Cada relato recibe un protocolo, es analizado por un equipo capacitado y remitido al órgano competente — Policía Civil, Policía Militar, Bomberos, órganos ambientales y otros.")}</p>
            <p>{L("A identidade de quem denuncia nunca é pedida nem registrada. O protocolo permite acompanhar o andamento e enviar novas informações sem se identificar.", "The identity of the person reporting is never requested or recorded. The report number lets you track progress and send new information without identifying yourself.", "La identidad de quien denuncia nunca se pide ni se registra. El protocolo permite seguir el avance y enviar nueva información sin identificarse.")}</p>
          </div>
          <ul className="hm-inst-garantias">
            <li><Lock size={20} /><div><b>{L("Sigilo garantido", "Confidentiality guaranteed", "Confidencialidad garantizada")}</b><span>{L("Não pedimos nome, documento ou telefone.", "We never ask for your name, ID or phone.", "No pedimos nombre, documento ni teléfono.")}</span></div></li>
            <li><Clock size={20} /><div><b>{L("24 horas", "24 hours", "24 horas")}</b><span>{L("A central recebe denúncias todos os dias.", "The center receives reports every day.", "La central recibe denuncias todos los días.")}</span></div></li>
            <li><CheckCircle2 size={20} /><div><b>{L("Encaminhamento", "Referral", "Remisión")}</b><span>{L("A informação chega aos órgãos responsáveis.", "The information reaches the responsible agencies.", "La información llega a los órganos responsables.")}</span></div></li>
            <li><Eye size={20} /><div><b>{L("Acompanhamento", "Tracking", "Seguimiento")}</b><span>{L("Consulte o andamento pelo protocolo.", "Check the progress with your report number.", "Consulte el avance con el protocolo.")}</span></div></li>
          </ul>
        </div>
      </section>

      {mostra(c.menuNoticias) && noticias.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="hm-inst-titulo"><h2>{L("Notícias e resultados", "News and results", "Noticias y resultados")}</h2><Link href="/noticias">{L("Ver todas", "See all", "Ver todas")} <ArrowRight size={15} /></Link></div>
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
          <div className="hm-inst-titulo"><h2>{L("Canais de atendimento", "Ways to reach us", "Canales de atención")}</h2><p>{L("Escolha o canal mais fácil para você. Em todos, a denúncia é anônima.", "Choose the easiest channel for you. In all of them, your report is anonymous.", "Elija el canal más fácil para usted. En todos, la denuncia es anónima.")}</p></div>
          <div className="hm-inst-canais">
            <a href="tel:181"><Phone size={22} /><b>{L("Telefone 181", "Phone 181", "Teléfono 181")}</b><span>{L("Gratuito, 24 horas", "Free, 24 hours", "Gratis, 24 horas")}</span></a>
            {mostra(c.menuDenuncie) && <Link href="/denuncie"><Send size={22} /><b>{L("Formulário do site", "Website form", "Formulario del sitio")}</b><span>{L("Com fotos e localização", "With photos and location", "Con fotos y ubicación")}</span></Link>}
            <span className="hm-inst-canal"><MessageCircle size={22} /><b>{L("Chat do site", "Website chat", "Chat del sitio")}</b><span>{L("No botão do canto da tela", "Button in the corner of the screen", "Botón en la esquina de la pantalla")}</span></span>
            {c.email && <a href={`mailto:${c.email}`}><Mail size={22} /><b>{L("E-mail", "E-mail", "Correo")}</b><span>{c.email}</span></a>}
          </div>
        </div>
      </section>
    </div>
  );
}

// ═══ IMPACTO — banner de tela cheia, números e procurados em destaque ═══════════════════════════════════════════════
export function HomeImpacto({ config: c, banner, procurados, desaparecidos, recompensas, noticias, idioma }: DadosHome) {
  const L = em(idioma);
  const H = textosHome(c, idioma); // textos do topo escritos no /admin (Configuração → Página inicial)
  const comRecompensa = procurados.filter((p) => p.recompensa);
  return (
    <div className="hm-imp">
      <section className="hm-imp-topo" style={{ ["--banner" as any]: banner }}>
        <div className="container hm-imp-topo-in">
          <div className="eyebrow">{H.chamada || L("Canal seguro e sigiloso", "Safe and confidential channel", "Canal seguro y confidencial")}</div>
          <h1>{H.titulo ? <TituloDestaque texto={H.titulo} /> : <>{L("Viu? Sabe?", "Saw it? Know something?", "¿Lo vio? ¿Lo sabe?")}<br /><span className="vermelho">{L("Denuncie.", "Report it.", "Denúncielo.")}</span></>}</h1>
          <p>{H.resumo || L("Sua informação pode salvar vidas. Anônimo, seguro e gratuito — 24 horas.", "Your information can save lives. Anonymous, safe and free — 24 hours.", "Su información puede salvar vidas. Anónimo, seguro y gratuito — 24 horas.")}</p>
          <div className="hm-imp-acoes">
            {mostra(c.menuDenuncie) && <Link href="/denuncie" className="btn btn-red btn-grande"><Send size={24} /><span><b>{L("Denunciar agora", "Report now", "Denunciar ahora")}</b><small>{L("anônimo e seguro", "anonymous and safe", "anónimo y seguro")}</small></span></Link>}
            <a href="tel:181" className="btn btn-outline btn-grande"><Phone size={24} /><span><b>{L("Ligue 181", "Call 181", "Llame al 181")}</b><small>{L("grátis, 24 horas", "free, 24 hours", "gratis, 24 horas")}</small></span></a>
          </div>
          <div className="hm-imp-numeros">
            {mostra(c.menuProcurados) && <Link href="/procurados"><strong>{procurados.length}</strong><span>{L("procurados", "wanted", "buscados")}</span></Link>}
            {mostra(c.menuDesaparecidos) && <Link href="/desaparecidos"><strong>{desaparecidos.length}</strong><span>{L("desaparecidos", "missing", "desaparecidos")}</span></Link>}
            {mostra(c.menuRecompensas) && <Link href="/recompensas"><strong>{recompensas.length}</strong><span>{L("recompensas", "rewards", "recompensas")}</span></Link>}
            <span><strong>24h</strong><span>{L("atendimento", "service", "atención")}</span></span>
          </div>
        </div>
      </section>

      {mostra(c.menuProcurados) && procurados.length > 0 && (
        <section className="section hm-imp-faixa">
          <div className="container">
            <div className="hm-imp-titulo"><div><div className="eyebrow">{L("Ajude a localizar", "Help locate", "Ayude a localizar")}</div><h2>{L("Procurados pela Justiça", "Wanted by the courts", "Buscados por la Justicia")}</h2></div><Link href="/procurados" className="btn btn-outline">{L("Ver todos", "See all", "Ver todos")} <ArrowRight size={16} /></Link></div>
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
            <div><Trophy size={40} /><div><div className="eyebrow">{L("Informação que vale", "Information that pays", "Información que vale")}</div><h2>{recompensas[0]?.valor || comRecompensa[0]?.recompensa}</h2><p>{recompensas[0]?.descricao || L(`Informações que levem à captura de ${comRecompensa[0]?.nome}.`, `Information leading to the capture of ${comRecompensa[0]?.nome}.`, `Información que lleve a la captura de ${comRecompensa[0]?.nome}.`)}</p></div></div>
            <Link href="/recompensas" className="btn btn-red">{L("Ver recompensas", "See rewards", "Ver recompensas")} <ArrowRight size={16} /></Link>
          </div>
        </section>
      )}

      {mostra(c.menuDesaparecidos) && desaparecidos.length > 0 && (
        <section className="section hm-imp-faixa">
          <div className="container">
            <div className="hm-imp-titulo"><div><div className="eyebrow">{L("Ajude uma família", "Help a family", "Ayude a una familia")}</div><h2>{L("Pessoas desaparecidas", "Missing persons", "Personas desaparecidas")}</h2></div><Link href="/desaparecidos" className="btn btn-outline">{L("Ver todas", "See all", "Ver todas")} <ArrowRight size={16} /></Link></div>
            <div className="hm-imp-pessoas">
              {desaparecidos.slice(0, 8).map((p) => (
                <Link key={p.id} href="/desaparecidos" className="hm-imp-pessoa">
                  <Foto src={p.fotoUrl} alt={p.nome} />
                  <div><b>{p.nome}</b><span>{[p.idade ? `${p.idade} ${L("anos", "years old", "años")}` : "", p.municipio].filter(Boolean).join(" · ")}</span>{p.dataDesaparecimento && <span>{L("Desde", "Since", "Desde")} {p.dataDesaparecimento}</span>}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {mostra(c.menuNoticias) && noticias.length > 0 && (
        <section className="section soft">
          <div className="container">
            <div className="hm-imp-titulo"><div><div className="eyebrow">{L("Resultados", "Results", "Resultados")}</div><h2>{L("A população ajudou", "The public helped", "La población ayudó")}</h2></div><Link href="/noticias" className="btn btn-outline">{L("Todas as notícias", "All news", "Todas las noticias")} <ArrowRight size={16} /></Link></div>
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
export function HomeCompacto({ config: c, noticias, baralhos, idioma }: DadosHome) {
  const L = em(idioma);
  const H = textosHome(c, idioma); // textos do topo escritos no /admin (Configuração → Página inicial)
  const atalhos = [
    mostra(c.menuProcurados) && { href: "/procurados", icone: <ScanSearch size={22} />, titulo: L("Procurados", "Wanted", "Buscados") },
    mostra(c.menuDesaparecidos) && { href: "/desaparecidos", icone: <UserSearch size={22} />, titulo: L("Desaparecidos", "Missing persons", "Desaparecidos") },
    mostra(c.menuRecompensas) && { href: "/recompensas", icone: <Trophy size={22} />, titulo: L("Recompensas", "Rewards", "Recompensas") },
    ...(mostra(c.menuBaralhos) ? baralhos.map((b) => ({ href: `/baralho/${b.slug}`, icone: <Spade size={22} />, titulo: b.nome })) : []),
    mostra(c.menuNoticias) && { href: "/noticias", icone: <Megaphone size={22} />, titulo: L("Notícias e resultados", "News and results", "Noticias y resultados") },
    { href: "/sobre", icone: <BookOpen size={22} />, titulo: L("Como funciona o 181", "How 181 works", "Cómo funciona el 181") },
  ].filter(Boolean) as { href: string; icone: React.ReactNode; titulo: string }[];
  return (
    <div className="hm-cmp">
      <div className="hm-cmp-col">
        <section className="hm-cmp-topo">
          <div className="hm-cmp-selo"><Lock size={14} /> {H.chamada || L("Anônimo · Seguro · 24 horas", "Anonymous · Safe · 24 hours", "Anónimo · Seguro · 24 horas")}</div>
          <h1>{H.titulo ? <TituloDestaque texto={H.titulo} /> : <>{L("Viu? Sabe?", "Saw it? Know something?", "¿Lo vio? ¿Lo sabe?")} <span className="vermelho">{L("Denuncie.", "Report it.", "Denúncielo.")}</span></>}</h1>
          <p>{H.resumo || L("Você não precisa se identificar.", "You don't need to identify yourself.", "No necesita identificarse.")}</p>
        </section>
        <div className="hm-cmp-botoes">
          {mostra(c.menuDenuncie) && <Link href="/denuncie" className="hm-cmp-botao vermelho"><Send size={24} /><span><b>{L("Fazer denúncia", "Make a report", "Hacer una denuncia")}</b><small>{L("pelo site, em poucos minutos", "online, in a few minutes", "por el sitio, en pocos minutos")}</small></span><ChevronRight size={20} /></Link>}
          <a href="tel:181" className="hm-cmp-botao"><Phone size={24} /><span><b>{L("Ligar 181", "Call 181", "Llamar al 181")}</b><small>{L("gratuito, 24 horas", "free, 24 hours", "gratis, 24 horas")}</small></span><ChevronRight size={20} /></a>
          <Link href="/acompanhar" className="hm-cmp-botao"><Search size={24} /><span><b>{L("Acompanhar", "Track", "Seguir")}</b><small>{L("com o protocolo", "with your report number", "con el protocolo")}</small></span><ChevronRight size={20} /></Link>
        </div>
        <nav className="hm-cmp-lista" aria-label={L("Atalhos", "Shortcuts", "Accesos")}>
          {atalhos.map((a) => <Link key={a.href + a.titulo} href={a.href}><span className="hm-cmp-ic">{a.icone}</span>{a.titulo}<ChevronRight size={18} /></Link>)}
        </nav>
        {mostra(c.menuNoticias) && noticias.length > 0 && (
          <section className="hm-cmp-noticias">
            <h2>{L("Últimas notícias", "Latest news", "Últimas noticias")}</h2>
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

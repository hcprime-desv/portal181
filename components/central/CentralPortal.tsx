"use client";
// CENTRAL DE DENÚNCIAS do site — portal181.com.br/central (dono, 30/11/2026): com CARA DE SITE (topo e rodapé do Portal, login em
// cartão, layout da central do PetGo360) no lugar do painel do DD360 embutido. Login = usuários do DD360 (lib/central/sessao.ts);
// menu Denúncias · Indicadores · Relatórios. Tudo no banco do DD360 (mesmas coleções da Central DD).
import React, { useEffect, useRef, useState } from "react";
import { CSS_CENTRAL } from "./estilo";
import Denuncias from "./Denuncias";
import Indicadores from "./Indicadores";
import Dashboard from "./Dashboard";
import Relatorios from "./Relatorios";
import { entrarCentral, lerSessaoCentral, sairCentral, type SessaoCentral } from "@/lib/central/sessao";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import { LogoTopo } from "@/components/public/Header";
import { BotaoTema } from "@/components/public/Tema";

type Aba = "denuncias" | "dashboard" | "indicadores" | "relatorios";
const ABAS: [Aba, string][] = [["denuncias", "Denúncias"], ["dashboard", "Dashboard"], ["indicadores", "Indicadores"], ["relatorios", "Relatórios"]];

export default function CentralPortal() {
  const [sessao, setSessao] = useState<SessaoCentral | null | undefined>(undefined);
  const [aba, setAba] = useState<Aba>("denuncias");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);
  const [escuro, setEscuro] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const [modo, setModo] = useState<"celular" | "medio" | "largo">("largo");

  useEffect(() => {
    setSessao(lerSessaoCentral());
    try { const q = new URLSearchParams(location.search); setCasoDoLink(q.get("caso")); const a = q.get("aba"); if (a === "dashboard" || a === "indicadores" || a === "relatorios") setAba(a); } catch { /* */ }
  }, []);
  // tema do site (data-tema="escuro")
  useEffect(() => {
    const ler = () => setEscuro(document.documentElement.getAttribute("data-tema") === "escuro");
    ler(); const o = new MutationObserver(ler); o.observe(document.documentElement, { attributes: true }); return () => o.disconnect();
  }, []);
  useEffect(() => {
    const el = raiz.current; if (!el) return;
    const medir = () => { const w = el.clientWidth; setModo(w < 760 ? "celular" : w < 1240 ? "medio" : "largo"); };
    medir(); const o = new ResizeObserver(medir); o.observe(el); return () => o.disconnect();
  }, [sessao]);
  const [menuAberto, setMenuAberto] = useState(false);
  const [pedirBusca, setPedirBusca] = useState(0);
  const [casoDoLink, setCasoDoLink] = useState<string | null>(null);
  const buscar = () => { trocarAba("denuncias"); setPedirBusca((n) => n + 1); };
  const trocarAba = (a: Aba) => { setMenuAberto(false); setAba(a); try { history.replaceState(null, "", a === "denuncias" ? "/central" : `/central?aba=${a}`); } catch { /* */ } };

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault(); setErro(""); setEntrando(true);
    try { const r = await entrarCentral(email, senha); if (r.ok) setSessao(r.sessao); else setErro(r.erro); }
    finally { setEntrando(false); }
  };
  const sair = async () => { await sairCentral(); setSessao(null); setSenha(""); };

  // TOPO ÚNICO (dono, 30/11/2026): o do site (mesmas classes: logo, menu, dia/noite, pesquisa) com os itens da central e o atendente
  const topoCentral = (
    <div className="topo-fixo">
      <header className="topbar">
        <div className="container nav">
          <Link className="brand" href="/" aria-label="Portal — início"><LogoTopo /></Link>
          <nav className={`links${menuAberto ? " aberto" : ""}`} aria-label="Menu da central">
            {sessao ? ABAS.map(([k, r]) => <a key={k} href={k === "denuncias" ? "/central" : `/central?aba=${k}`} className={aba === k ? "ativo" : undefined} onClick={(e) => { e.preventDefault(); trocarAba(k); }}>{r}</a>)
              : <Link href="/">Voltar ao site</Link>}
            {sessao ? <button type="button" className="so-mobile" onClick={sair}>Sair ({sessao.nome})</button> : null}
          </nav>
          <BotaoTema />
          <div className="nav-actions">
            {sessao ? <button type="button" className="busca" onClick={buscar} aria-label="Pesquisar denúncia (protocolo, bairro, palavra)" title="Pesquisar denúncia"><Search size={19} /></button> : null}
            {sessao ? (<>
              <span className="cdp-topo-quem" title={sessao.email}><span className="cdp-topo-avatar">{sessao.nome.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase()}</span><span><b>{sessao.nome}</b><small>Disque Denúncia</small></span></span>
              <button type="button" className="btn btn-outline" onClick={sair}>Sair</button>
            </>) : null}
          </div>
          {sessao ? <button className="menu-btn" type="button" onClick={() => setMenuAberto((v) => !v)} aria-label={menuAberto ? "Fechar menu" : "Abrir menu"} aria-expanded={menuAberto}>{menuAberto ? <X size={26} /> : <Menu size={26} />}</button> : null}
        </div>
      </header>
    </div>
  );

  if (sessao === undefined) return <div className="container" style={{ padding: 40 }}>Carregando…</div>;
  if (!sessao) return (<>{topoCentral}
    <section className="section"><div className="container cdp-login-pagina" style={{ maxWidth: 460 }}>
      <div className="card" style={{ padding: 28 }}>
        <span className="eyebrow">Disque Denúncia · acesso restrito</span>
        <h1 style={{ fontSize: 26, margin: "6px 0 4px" }}>Central de denúncias</h1>
        <p style={{ opacity: 0.8, marginBottom: 18 }}>Entre para atender as denúncias que chegam pelo WhatsApp, pelo chat e pelo formulário do site: conversar com o denunciante (anônimo), registrar e enviar aos órgãos.</p>
        <form onSubmit={entrar} style={{ display: "grid", gap: 10 }}>
          <label className="campo">E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" /></label>
          <label className="campo">Senha<input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required autoComplete="current-password" /></label>
          {erro ? <div style={{ color: "#EA534A", fontWeight: 700 }}>{erro}</div> : null}
          <button className="btn btn-primary" disabled={entrando}>{entrando ? "Entrando…" : "Entrar"}</button>
        </form>
        <p style={{ marginTop: 18, fontSize: 13, opacity: 0.75 }}>Acesso só para a equipe do Disque Denúncia. Quem quer denunciar usa o botão <b>Denunciar</b> — é anônimo.</p>
      </div>
    </div></section>
  </>);
  return (<>{topoCentral}
    <div style={{ padding: "12px clamp(8px, 2vw, 24px) 16px" }}>
      <div ref={raiz} className={`cdp cdp-m-${modo} ${escuro ? "cdp-escuro" : ""}`}>
        <style>{CSS_CENTRAL}</style>
        {aba === "denuncias" ? <Denuncias sessao={sessao} modo={modo} pedirBusca={pedirBusca} abrirId={casoDoLink} /> : aba === "dashboard" ? <Dashboard /> : aba === "indicadores" ? <Indicadores /> : <Relatorios />}
      </div>
    </div>
  </>);
}

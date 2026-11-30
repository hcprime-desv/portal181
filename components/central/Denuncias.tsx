"use client";
// DENÚNCIAS — a central do site (dono, 30/11/2026), no layout da central do PetGo360 (modelo 6): indicadores no topo, fila em
// cartões (atendimentos do WhatsApp / chat do site / formulário + denúncias), atendimento no centro (etapas, abas, CONVERSA AO
// VIVO) e, à direita, local, envios por e-mail e o histórico do denunciante (código cifrado). Abrir um atendimento da fila já
// ASSUME (sem botão "Assumir", como na Central DD). Sem "Transferir". No lugar da difusão: "Enviar por e-mail" (PDF).
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  COR_ETAPA, ETAPAS, ROTULO_ETAPA, ROTULO_FILTRO, abrirAssumindo, arquivarCaso, lerChat, canalDo, concluirCaso, envios, etapaDoCaso, juntarCasos,
  lugarDo, naturezaDo, ouvirAtendimentos, ouvirDenuncias, ouvirDoDenunciante, ouvirMensagens, recebidoEm, type Caso, type Etapa,
} from "@/lib/central/dados";
import type { SessaoCentral } from "@/lib/central/sessao";
import { Conversa } from "./Conversa";
import { EnviarEmail, RegistrarDenuncia } from "./Janelas";

const quando = (ms: any) => {
  const n = Number(ms) || 0; if (!n) return "—";
  const min = Math.round((Date.now() - n) / 60000);
  if (min < 1) return "agora"; if (min < 60) return `há ${min} min`; const h = Math.round(min / 60); if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24); return d === 1 ? "ontem" : `${d} dias`;
};
const dataHora = (ms: any) => (Number(ms) ? new Date(Number(ms)).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—");
/** Campos da natureza para mostrar (sem os controles internos do DD360 — difusão imediata, sigilo, tags) */
const INTERNOS = new Set(["natureza", "tags", "difusaoImediata", "bloquearSigilosa", "procuradoId", "desaparecidoId"]);
const ROTULOS: Record<string, string> = { classificacao: "Classificação", quantidade: "Quantidade" };
export const camposDaNatureza = (dados: any): [string, string][] => Object.entries(dados ?? {})
  .filter(([k, v]) => !INTERNOS.has(k) && typeof v !== "boolean" && typeof v !== "object" && String(v ?? "").trim())
  .map(([k, v]) => [ROTULOS[k] ?? k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()), String(v)]);
const esc = (s: any) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));

export default function Denuncias({ sessao, modo, pedirBusca = 0, abrirId = null }: { sessao: SessaoCentral; modo: "celular" | "medio" | "largo"; pedirBusca?: number; abrirId?: string | null }) {
  // a lupa do topo leva à busca da fila
  const buscaRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (pedirBusca) { buscaRef.current?.focus(); buscaRef.current?.select(); } }, [pedirBusca]);
  const [chats, setChats] = useState<any[] | null>(null);
  const [dens, setDens] = useState<any[]>([]);
  const [filtro, setFiltro] = useState<"todas" | Etapa>("todas");
  const [busca, setBusca] = useState("");
  const [idSel, setIdSel] = useState<string | null>(null);
  const [aba, setAba] = useState<"atendimento" | "local" | "historico">("atendimento");
  const [abaLado, setAbaLado] = useState<"local" | "denunciante">("local");
  const [aviso, setAviso] = useState("");
  const [registrar, setRegistrar] = useState(false);
  const [enviarEmail, setEnviarEmail] = useState(false);
  const [verDetalhe, setVerDetalhe] = useState(false);
  const [ladoAberto, setLadoAberto] = useState(false);
  const [msgs, setMsgs] = useState<any[]>([]);
  const [enviosDen, setEnviosDen] = useState<any[]>([]);
  const [doDen, setDoDen] = useState<any[]>([]);

  useEffect(() => { const a = ouvirAtendimentos(setChats), b = ouvirDenuncias(90, setDens); return () => { a(); b(); }; }, []);
  const casos = useMemo(() => juntarCasos(chats ?? [], dens), [chats, dens]);
  const contar = (e: Etapa) => casos.filter((c) => etapaDoCaso(c) === e).length;
  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return casos.filter((c) => (filtro === "todas" ? etapaDoCaso(c) !== "arquivada" : etapaDoCaso(c) === filtro))
      .filter((c) => !q || [c.id, naturezaDo(c), lugarDo(c), c.denuncia?.relato, c.chat?.value, canalDo(c)].join(" ").toLowerCase().includes(q))
      .sort((a, b) => {
        const pa = etapaDoCaso(a) === "nova" ? 0 : 1, pb = etapaDoCaso(b) === "nova" ? 0 : 1;
        return pa - pb || recebidoEm(b) - recebidoEm(a);
      });
  }, [casos, filtro, busca]);
  // atendimento JÁ ENCERRADO (a denúncia foi registrada): carrega para a conversa continuar visível
  const [chatEncerrado, setChatEncerrado] = useState<any | null>(null);
  const base = casos.find((c) => c.id === idSel) ?? null;
  useEffect(() => { setChatEncerrado(null); if (base && !base.chat) lerChat(base.id).then(setChatEncerrado).catch(() => {}); }, [base?.id, !!base?.chat]); // eslint-disable-line
  const caso: Caso | null = base ? (base.chat || !chatEncerrado ? base : { ...base, chat: chatEncerrado }) : null;
  const et: Etapa = caso ? etapaDoCaso(caso) : "nova";

  // abrir = assumir (atendimento da fila)
  const abrir = async (c: Caso) => {
    setIdSel(c.id); setAba("atendimento"); setAviso(""); setVerDetalhe(true);
    try { await abrirAssumindo(c, sessao); } catch (e: any) { setAviso(`Não foi possível assumir: ${e?.message || e}`); }
  };
  // LINK DIRETO /central?caso=<protocolo>: abre (e assume, se estiver na fila) assim que a lista carrega
  const abriuDoLink = useRef(false);
  useEffect(() => {
    if (!abrirId || abriuDoLink.current || chats == null) return;
    const c = casos.find((x) => x.id === abrirId);
    if (c) { abriuDoLink.current = true; void abrir(c); }
  }, [abrirId, casos, chats]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!caso?.chat) { setMsgs([]); return; } return ouvirMensagens(caso.id, setMsgs); }, [caso?.id, !!caso?.chat]); // eslint-disable-line
  useEffect(() => { if (!caso?.denuncia) { setEnviosDen([]); return; } return envios(caso.id, setEnviosDen); }, [caso?.id, !!caso?.denuncia]); // eslint-disable-line
  const idDen = caso?.denuncia?.id_denunciante ?? caso?.chat?.id_anonimo ?? null;
  useEffect(() => { if (!idDen) { setDoDen([]); return; } return ouvirDoDenunciante(String(idDen), setDoDen); }, [idDen]);
  const outras = doDen.filter((x) => String(x.id) !== caso?.id).sort((a, b) => Number(b.created_at) - Number(a.created_at));

  // altura: fila, atendimento e lado ocupam até o fim da janela
  const corpoRef = useRef<HTMLDivElement>(null);
  const [altura, setAltura] = useState<number | null>(null);
  useLayoutEffect(() => {
    const medir = () => { const el = corpoRef.current; if (!el) return; setAltura(Math.max(500, Math.floor(window.innerHeight - el.getBoundingClientRect().top - 18))); };
    medir(); const t = setTimeout(medir, 500); window.addEventListener("resize", medir);
    return () => { clearTimeout(t); window.removeEventListener("resize", medir); };
  }, [modo]);

  // indicadores
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1).getTime();
  const esperas = (chats ?? []).filter((c) => Number(c.assumido_em) && Number(c.created_at) >= Date.now() - 7 * 864e5).map((c) => Number(c.assumido_em) - Number(c.created_at));
  const media = esperas.length ? esperas.reduce((a, b) => a + b, 0) / esperas.length / 60000 : null;
  const kpis: [string, string, string, string][] = [
    ["Novas hoje", String(casos.filter((c) => recebidoEm(c) >= hoje.getTime()).length), `${contar("nova")} esperando`, "#EA534A"],
    ["Em análise", String(contar("em_analise")), `${casos.filter((c) => c.chat?.id_agente === sessao.id && etapaDoCaso(c) === "em_analise").length} com você`, "#F59E0B"],
    ["Encaminhadas", String(casos.filter((c) => etapaDoCaso(c) === "encaminhada" && recebidoEm(c) >= inicioMes).length), "no mês", "#3B82F6"],
    ["Tempo até atender", media == null ? "—" : media < 60 ? `${Math.round(media)} min` : `${(media / 60).toFixed(1)} h`, "média 7 dias", "#06B197"],
  ];

  const concluir = async () => {
    if (!caso) return;
    const nota = window.prompt("Conclusão (o que foi feito):", ""); if (nota == null) return;
    await concluirCaso(caso, nota); setAviso("Denúncia concluída.");
  };
  const arquivar = async () => {
    if (!caso) return;
    const m = window.prompt("Motivo do arquivamento (trote, repetida, sem informação suficiente, de outro órgão…):", ""); if (m == null) return;
    await arquivarCaso(caso, sessao, m || "Arquivada pela central"); setAviso("Arquivada.");
  };
  const imprimir = () => {
    if (!caso?.denuncia) return;
    const d = caso.denuncia, l = d.local ?? {};
    const linhas: [string, any][] = [["Protocolo", caso.id], ["Recebida", dataHora(d.created_at)], ["Canal", canalDo(caso)], ["Natureza", d?.dados?.natureza],
      ...camposDaNatureza(d?.dados),
      ["Local", [l.logradouro, l.numero, l.bairro, [l.municipio, l.uf].filter(Boolean).join("/")].filter(Boolean).join(", ")], ["Referência", l.pontoReferencia],
      ["Relato", d.relato], ["Envolvidos", (d.envolvidos ?? []).map((e: any) => typeof e === "string" ? e : Object.values(e ?? {}).filter(Boolean).join(" · ")).join("; ")]];
    const w = window.open("", "_blank"); if (!w) return;
    w.document.write(`<html><head><meta charset="utf-8"><title>Denúncia ${esc(caso.id)}</title><style>body{font-family:Arial,sans-serif;padding:28px;color:#1a1a1f}td{padding:6px 14px 6px 0;vertical-align:top}td:first-child{color:#666;white-space:nowrap;text-transform:capitalize}.s{color:#b42828;font-size:12px;margin-top:18px}</style></head><body>
      <h2>Disque Denúncia — ${esc(caso.id)}</h2><table>${linhas.filter(([, v]) => String(v ?? "").trim()).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table>
      <p class="s">DENÚNCIA ANÔNIMA — a identidade do denunciante não é registrada. Documento sigiloso, uso exclusivo do destinatário.</p><script>setTimeout(()=>print(),500)</script></body></html>`);
    w.document.close();
  };

  const celular = modo === "celular";
  const lado = caso ? (<>
    <div className="cdp-abas-mini">
      <button className={abaLado === "local" ? "on" : ""} onClick={() => setAbaLado("local")}>Local</button>
      <button className={abaLado === "denunciante" ? "on" : ""} onClick={() => setAbaLado("denunciante")}>Histórico do denunciante{outras.length ? ` (${outras.length})` : ""}</button>
    </div>
    {abaLado === "local" ? (<>
      {caso.denuncia ? <Mapa caso={caso} altura={150} /> : <p className="cdp-sub">O local entra ao registrar a denúncia.</p>}
      <div style={{ margin: "8px 0 16px", fontSize: 13 }}>{lugarDo(caso) || "—"}{caso.denuncia?.local?.pontoReferencia ? ` · ${caso.denuncia.local.pontoReferencia}` : ""}</div>
    </>) : (
      <div style={{ marginBottom: 16 }}>
        {!idDen ? <p className="cdp-sub">Sem código do denunciante neste atendimento.</p> : (<>
          <div className="cdp-sub" style={{ marginBottom: 8 }}>Denunciante <b>#{String(idDen).slice(0, 8).toUpperCase()}</b> (código cifrado — ninguém sabe quem é) · {outras.length + 1} denúncia(s)</div>
          {!outras.length ? <p className="cdp-sub">Primeira denúncia desta pessoa.</p> : outras.map((o) => (
            <button key={o.id} className="cdp-cartao" style={{ borderLeftColor: "#94A3B8" }} onClick={() => { const c = casos.find((x) => x.id === String(o.id)); if (c) void abrir(c); }}>
              <div className="cdp-linha"><b>{o?.dados?.natureza || "Denúncia"}</b><span className="cdp-sub">{dataHora(o.created_at)}</span></div>
              <div className="cdp-sub cdp-corta">{o.relato}</div>
            </button>
          ))}
        </>)}
      </div>
    )}
    <div className="cdp-rot">ENVIADA POR E-MAIL</div>
    {!enviosDen.length ? <p className="cdp-sub" style={{ marginBottom: 14 }}>{caso.denuncia ? "Ainda não enviada." : "Registre a denúncia para enviar."}</p> : enviosDen.map((e) => (
      <div key={e.id} className="cdp-tramite">
        <div className="cdp-linha"><b>{(e.destinos ?? []).map((x: any) => x.nome).filter(Boolean).join(", ") || "E-mail"}</b>
          <span className="cdp-pill" style={{ background: e.status === "enviado" ? "#06B19722" : e.status === "erro" ? "#EA534A22" : "#F59E0B22", color: e.status === "enviado" ? "#06B197" : e.status === "erro" ? "#EA534A" : "#D97706" }}>{e.status === "enviado" ? "Enviado" : e.status === "erro" ? "Erro" : "Enviando"}</span></div>
        <div className="cdp-sub">{(e.emails ?? []).join(", ")} · {dataHora(e.enviado_em ?? e.created_at)}{e.pedido_por?.nome ? ` · por ${e.pedido_por.nome}` : ""}</div>
        {e.erro ? <div className="cdp-nota" style={{ color: "#EA534A" }}>{e.erro}</div> : null}
      </div>
    ))}
  </>) : null;

  const abas = [["atendimento", "Atendimento"], ["local", "Local"], ["historico", "Histórico"]] as const;
  return (<>
    <div className="cdp-kpis">
      {kpis.map(([t, v, s, c]) => (
        <div key={t} className="cdp-kpi" style={{ background: `linear-gradient(135deg, ${c}22, var(--cdp-card) 70%)` }}>
          <div className="cdp-sub">{t}</div><div className="cdp-kpi-v">{v}</div><div style={{ color: c, fontWeight: 700, fontSize: 12.5 }}>{s}</div>
        </div>
      ))}
    </div>
    <div ref={corpoRef} className="cdp-corpo" style={!celular && altura ? { height: altura } : undefined}>
      {/* FILA */}
      <section className="cdp-card cdp-fila" hidden={celular && verDetalhe}>
        <div className="cdp-linha"><h2>Denúncias</h2>{contar("nova") ? <span className="cdp-pill" style={{ background: "#EA534A", color: "#fff" }}>{contar("nova")} novas</span> : null}</div>
        <input ref={buscaRef} className="cdp-input" placeholder="🔍 Buscar protocolo, bairro, palavra…" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <div className="cdp-chips">
          {(["todas", ...ETAPAS, "arquivada"] as const).map((f) => (
            <button key={f} className={`cdp-chip ${filtro === f ? "on" : ""}`} onClick={() => setFiltro(f)}>{f === "todas" ? `Todas ${casos.filter((c) => etapaDoCaso(c) !== "arquivada").length}` : `${ROTULO_FILTRO[f]} ${contar(f)}`}</button>
          ))}
        </div>
        <div className="cdp-rolagem">
          {chats == null ? <p className="cdp-sub">Carregando…</p> : !lista.length ? <p className="cdp-sub">Nenhuma denúncia {filtro === "todas" ? "" : "nesta situação"}.</p> : lista.map((c) => {
            const e = etapaDoCaso(c);
            const naoLidas = Number(c.chat?.unseen_count) || 0;
            return (
              <button key={c.id} className={`cdp-cartao ${c.id === idSel ? "sel" : ""}`} style={{ borderLeftColor: c.chat?.prioridade === "crítica" || c.chat?.urgente ? "#EA534A" : COR_ETAPA[e] }} onClick={() => void abrir(c)}>
                <div className="cdp-linha"><b>{naturezaDo(c)}</b><span className="cdp-sub">{quando(recebidoEm(c))}</span></div>
                <div className="cdp-sub cdp-corta">{c.denuncia?.relato || String(c.chat?.value ?? c.chat?.last_message?.body ?? "").replace(/\*/g, "") || "—"}</div>
                <div className="cdp-linha"><span className="cdp-sub">{lugarDo(c) ? `📍 ${lugarDo(c)}` : `💬 ${canalDo(c)}`}</span>
                  <span style={{ display: "flex", gap: 4 }}>
                    {naoLidas && e !== "nova" ? <span className="cdp-pill" style={{ background: "#2563EB", color: "#fff" }}>{naoLidas}</span> : null}
                    <span className="cdp-pill" style={{ background: COR_ETAPA[e] + "22", color: COR_ETAPA[e] }}>{ROTULO_ETAPA[e]}</span>
                  </span></div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ATENDIMENTO */}
      <main className={`cdp-centro ${celular ? (verDetalhe ? "detalhe" : "escondido") : ""}`}>
        {!caso ? <div className="cdp-card cdp-vazio">Escolha uma denúncia na fila — ao abrir, ela fica com você.</div> : (<>
          <div className="cdp-card" style={{ padding: "16px 20px" }}>
            <div className="cdp-linha cdp-cab" style={{ alignItems: "flex-start", gap: 10 }}>
              {celular ? <button className="cdp-icone" style={{ width: 34, height: 34 }} onClick={() => setVerDetalhe(false)} aria-label="Voltar para a fila">‹</button> : null}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="cdp-fraco">{caso.id} · recebida pelo {canalDo(caso)} {quando(recebidoEm(caso))}{caso.chat?.nome_agente ? ` · com ${caso.chat.nome_agente}` : caso.denuncia?.assumido_por ? ` · com ${caso.denuncia.assumido_por}` : ""}</div>
                <h1 className="cdp-h1">{naturezaDo(caso)}{lugarDo(caso) ? ` — ${lugarDo(caso)}` : ""}</h1>
              </div>
              <div className="cdp-acoes">
                {modo === "medio" ? <button className="cdp-btn" onClick={() => setLadoAberto(true)}>☰ Detalhes</button> : null}
                {caso.denuncia ? <button className="cdp-btn" onClick={imprimir}>🖨 PDF</button> : null}
                {et !== "concluida" && et !== "arquivada" ? (<>
                  {caso.chat ? <button className="cdp-btn cdp-btn-suave" onClick={() => setRegistrar(true)}>{caso.denuncia ? "✎ Conferir denúncia" : "＋ Registrar denúncia"}</button> : null}
                  {caso.denuncia ? <button className="cdp-btn cdp-btn-p" onClick={() => setEnviarEmail(true)}>✉ Enviar por e-mail</button> : null}
                  {caso.denuncia ? <button className="cdp-btn cdp-btn-ok" onClick={concluir}>Concluir</button> : null}
                  <button className="cdp-btn" onClick={arquivar} title="Trote, repetida, sem informação, de outro órgão">Arquivar</button>
                </>) : null}
              </div>
            </div>
            <div className="cdp-etapas">
              {ETAPAS.map((e, i) => {
                const pos = et === "arquivada" ? -1 : ETAPAS.indexOf(et), feito = pos >= i;
                return (
                  <div key={e} className="cdp-etapa" style={{ flex: i < 3 ? 1 : "none" }}>
                    <span className="cdp-bola" style={{ background: feito ? "#2563EB" : "var(--cdp-linha)", color: feito ? "#fff" : "var(--cdp-fraco)" }}>{pos > i ? "✓" : i + 1}</span>
                    <b style={{ color: feito ? "var(--cdp-txt)" : "var(--cdp-fraco)" }}>{e === "nova" ? "Recebida" : ROTULO_ETAPA[e]}</b>
                    {i < 3 ? <span className="cdp-traco" style={{ background: pos > i ? "#2563EB" : "var(--cdp-linha)" }} /> : null}
                  </div>
                );
              })}
            </div>
            {et === "arquivada" ? <div className="cdp-alerta" style={{ marginTop: 12 }}>Arquivada{caso.denuncia?.motivo_arquivamento ? `: ${caso.denuncia.motivo_arquivamento}` : ""}.</div> : null}
            {aviso ? <div className="cdp-aviso">{aviso}</div> : null}
          </div>

          <div className="cdp-card cdp-painel">
            <div className="cdp-abas">{abas.map(([k, r]) => <button key={k} className={aba === k ? "on" : ""} onClick={() => setAba(k)}>{r}</button>)}</div>
            {aba === "atendimento" ? (<>
              {caso.denuncia?.relato ? (
                <div className="cdp-relato">
                  <div className="cdp-rot">RELATO</div>
                  <p>{caso.denuncia.relato}</p>
                  <div className="cdp-sub">{camposDaNatureza(caso.denuncia?.dados).map(([k, v]) => `${k}: ${v}`).join(" · ")}</div>
                </div>
              ) : null}
              {caso.chat ? <Conversa chat={caso.chat} sessao={sessao} encerrado={String(caso.chat.status) === "finalizado"} />
                : <div className="cdp-pad"><p className="cdp-sub">Denúncia sem conversa (registrada direto). Use “Enviar por e-mail”, “Concluir” ou “Arquivar”.</p></div>}
            </>) : aba === "local" ? (
              <div className="cdp-pad">{caso.denuncia ? <Mapa caso={caso} altura={celular ? 240 : 340} /> : null}<p style={{ marginTop: 10 }}>{lugarDo(caso) || "Local ainda não informado."}</p></div>
            ) : (
              <div className="cdp-pad">
                {[[recebidoEm(caso), "Recebida", `pelo ${canalDo(caso)}`], [caso.chat?.assumido_em, "Em atendimento", caso.chat?.nome_agente ?? ""], [caso.denuncia?.registrada_em, "Denúncia registrada", caso.denuncia?.registrada_por ?? ""],
                  ...enviosDen.map((e) => [e.enviado_em ?? e.created_at, e.status === "enviado" ? "Enviada por e-mail" : e.status === "erro" ? "Erro no envio" : "Envio pedido", (e.emails ?? []).join(", ")]),
                  [caso.denuncia?.finalizado_em, "Concluída", caso.denuncia?.observacoes_central ?? ""], [caso.denuncia?.status_at && et === "arquivada" ? caso.denuncia.status_at : null, "Arquivada", caso.denuncia?.motivo_arquivamento ?? ""]]
                  .filter((h) => Number(h[0])).sort((a, b) => Number(a[0]) - Number(b[0]))
                  .map((h, i) => <div key={i} className="cdp-hist"><span className="cdp-fraco">{dataHora(h[0])}</span> <b>{h[1]}</b>{h[2] ? ` — ${h[2]}` : ""}</div>)}
              </div>
            )}
          </div>
        </>)}
      </main>

      {modo === "largo" ? <aside className="cdp-card cdp-lado">{lado}</aside> : null}
    </div>

    {modo === "medio" && ladoAberto && caso ? (
      <div className="cdp-modal" style={{ placeItems: "stretch end", padding: 0 }} onMouseDown={(e) => e.target === e.currentTarget && setLadoAberto(false)}>
        <aside className="cdp-card cdp-gaveta"><div className="cdp-linha" style={{ marginBottom: 10 }}><b>Detalhes · {caso.id}</b><button className="cdp-icone" style={{ width: 32, height: 32 }} onClick={() => setLadoAberto(false)}>✕</button></div>{lado}</aside>
      </div>
    ) : null}
    {registrar && caso ? <RegistrarDenuncia caso={caso} sessao={sessao} mensagens={msgs} aoFechar={(ok) => { setRegistrar(false); if (ok) { setAviso("Denúncia registrada — o denunciante recebeu o protocolo."); setEnviarEmail(true); } }} /> : null}
    {enviarEmail && caso ? <EnviarEmail idDenuncia={caso.id} sessao={sessao} aoFechar={(m) => { setEnviarEmail(false); if (m) setAviso(m); }} /> : null}
  </>);
}

function Mapa({ caso, altura }: { caso: Caso; altura: number }) {
  const l = caso.denuncia?.local ?? {};
  const q = l.latitude != null && Number.isFinite(Number(l.latitude)) ? `${l.latitude},${l.longitude}` : [l.logradouro, l.numero, l.bairro, l.municipio, l.uf].filter(Boolean).join(", ");
  if (!q) return null;
  return <iframe title="Mapa" className="cdp-mapa" style={{ height: altura }} loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=16&output=embed`} />;
}

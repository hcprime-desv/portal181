"use client";
// JANELAS DA CENTRAL (dono, 30/11/2026): REGISTRAR a denúncia do atendimento (natureza do DD360 com os campos dela, local,
// relato tirado da conversa, envolvidos e anexos da conversa) e ENVIAR POR E-MAIL o PDF (órgãos do cadastro do DD360 com e-mail
// + outro e-mail) — no lugar da difusão. Gravação igual à do painel (lib/central/dados.ts).
import React, { useEffect, useMemo, useState } from "react";
import { naturezas, orgaosComEmail, pedirEnvioEmail, registrarDenuncia, type Caso } from "@/lib/central/dados";
import type { SessaoCentral } from "@/lib/central/sessao";
import { anexoDe, ehDaCentral } from "./Conversa";

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());

export function RegistrarDenuncia({ caso, sessao, mensagens, aoFechar }: { caso: Caso; sessao: SessaoCentral; mensagens: any[]; aoFechar: (registrou: boolean) => void }) {
  const d = caso.denuncia ?? {};
  const [lista, setLista] = useState<any[]>([]);
  const [natureza, setNatureza] = useState<string>(d?.dados?.natureza ?? "");
  const [campos, setCampos] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(d?.dados ?? {}).filter(([k]) => k !== "natureza").map(([k, v]) => [k, String(v ?? "")])));
  const doCidadao = mensagens.filter((m) => !ehDaCentral(m) && String(m.body ?? "").trim() && !anexoDe(m)).map((m) => String(m.body).replace(/\*/g, "").trim());
  const [relato, setRelato] = useState<string>(d?.relato || doCidadao.join("\n"));
  const lo = d?.local ?? {};
  const [local, setLocal] = useState<Record<string, string>>({ uf: lo.uf ?? "", municipio: lo.municipio ?? "", bairro: lo.bairro ?? "", logradouro: lo.logradouro ?? "", numero: lo.numero ?? "", pontoReferencia: lo.pontoReferencia ?? "" });
  const [envolvidos, setEnvolvidos] = useState<string>(Array.isArray(d?.envolvidos) ? d.envolvidos.map((e: any) => typeof e === "string" ? e : Object.values(e ?? {}).filter(Boolean).join(" · ")).filter(Boolean).join("\n") : "");
  const anexos = useMemo(() => mensagens.map(anexoDe).filter(Boolean).map((a) => ({ nome: a!.nome, tipo: a!.tipo, url: a!.url })), [mensagens]);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  useEffect(() => { naturezas().then(setLista).catch(() => setLista([])); }, []);
  const nat = lista.find((n) => n.nome === natureza);

  const salvar = async () => {
    setErro("");
    if (!natureza) { setErro("Escolha a natureza da denúncia."); return; }
    if (relato.trim().length < 10) { setErro("Escreva o relato (pelo menos 10 letras)."); return; }
    if (!local.municipio.trim()) { setErro("Informe o município."); return; }
    setSalvando(true);
    try { await registrarDenuncia(caso, sessao, { natureza, campos, relato: relato.trim(), local, envolvidos: envolvidos.trim(), anexos }); aoFechar(true); }
    catch (e: any) { setErro(e?.message || String(e)); }
    finally { setSalvando(false); }
  };
  const L = (rot: string, k: string, largo = false) => (
    <label className={`cdp-campo${largo ? " largo" : ""}`}>{rot}<input className="cdp-input" value={local[k] ?? ""} onChange={(e) => setLocal({ ...local, [k]: e.target.value })} /></label>
  );
  return (
    <div className="cdp-modal" onMouseDown={(e) => e.target === e.currentTarget && !salvando && aoFechar(false)}>
      <div className="cdp-card cdp-modal-caixa" style={{ width: 760 }}>
        <div className="cdp-linha" style={{ marginBottom: 12 }}><h2>Registrar denúncia · {caso.id}</h2><button className="cdp-icone" style={{ width: 32, height: 32 }} onClick={() => aoFechar(false)}>✕</button></div>
        <div className="cdp-modal-lista">
          <div className="cdp-form">
            <label className="cdp-campo largo">Natureza
              <select className="cdp-input" value={natureza} onChange={(e) => setNatureza(e.target.value)}>
                <option value="">Escolha…</option>{lista.map((n) => <option key={n.id} value={n.nome}>{n.nome}</option>)}
              </select>
            </label>
            {(nat?.fields ?? []).map((f: any) => (
              <label key={f.name} className="cdp-campo">{f.label}<input className="cdp-input" value={campos[f.name] ?? ""} onChange={(e) => setCampos({ ...campos, [f.name]: e.target.value })} /></label>
            ))}
            <label className="cdp-campo largo">Relato<textarea className="cdp-input" rows={5} value={relato} onChange={(e) => setRelato(e.target.value)} /></label>
            {L("Município", "municipio")}{L("UF", "uf")}{L("Bairro", "bairro")}{L("Rua / logradouro", "logradouro")}{L("Número", "numero")}{L("Ponto de referência", "pontoReferencia")}
            <label className="cdp-campo largo">Envolvidos e veículos (nome, apelido, características, placa…)<textarea className="cdp-input" rows={3} value={envolvidos} onChange={(e) => setEnvolvidos(e.target.value)} /></label>
          </div>
          {anexos.length ? <p className="cdp-sub" style={{ marginTop: 10 }}>📎 {anexos.length} anexo(s) da conversa entram na denúncia.</p> : null}
        </div>
        {erro ? <div className="cdp-erro" style={{ marginTop: 10 }}>{erro}</div> : null}
        <div className="cdp-acoes" style={{ marginTop: 12 }}>
          <button className="cdp-btn" disabled={salvando} onClick={() => aoFechar(false)}>Cancelar</button>
          <button className="cdp-btn cdp-btn-p" disabled={salvando} onClick={salvar}>{salvando ? "Registrando…" : "Registrar e escolher os e-mails"}</button>
        </div>
      </div>
    </div>
  );
}

export function EnviarEmail({ idDenuncia, sessao, aoFechar }: { idDenuncia: string; sessao: SessaoCentral; aoFechar: (msg?: string) => void }) {
  const [orgaos, setOrgaos] = useState<any[] | null>(null);
  const [marcados, setMarcados] = useState<Record<string, boolean>>({});
  const [outros, setOutros] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  useEffect(() => { orgaosComEmail().then(setOrgaos).catch(() => setOrgaos([])); }, []);
  const enviar = async () => {
    setErro("");
    const extras = outros.split(/[,;\s]+/).map((e) => e.trim()).filter(Boolean);
    const ruins = extras.filter((e) => !emailOk(e));
    if (ruins.length) { setErro(`E-mail inválido: ${ruins.join(", ")}`); return; }
    const escolhidos = (orgaos ?? []).filter((o) => marcados[o.id]);
    if (!escolhidos.length && !extras.length) { setErro("Escolha pelo menos um órgão ou digite um e-mail."); return; }
    setEnviando(true);
    try { const emails = await pedirEnvioEmail(idDenuncia, sessao, escolhidos, extras); aoFechar(`PDF da denúncia enviado para ${emails.join(", ")}.`); }
    catch (e: any) { setErro(e?.message || String(e)); }
    finally { setEnviando(false); }
  };
  return (
    <div className="cdp-modal" onMouseDown={(e) => e.target === e.currentTarget && !enviando && aoFechar()}>
      <div className="cdp-card cdp-modal-caixa">
        <div className="cdp-linha" style={{ marginBottom: 6 }}><h2>Enviar por e-mail</h2><button className="cdp-icone" style={{ width: 32, height: 32 }} onClick={() => aoFechar()}>✕</button></div>
        <p className="cdp-sub" style={{ marginBottom: 12 }}>Protocolo <b>{idDenuncia}</b>. Quem recebe o PDF da denúncia (com o logo, sem nenhum dado de quem denunciou)?</p>
        <div className="cdp-modal-lista">
          {orgaos == null ? <p className="cdp-sub">Carregando órgãos…</p> : !orgaos.length ? <p className="cdp-sub">Nenhum órgão com e-mail no cadastro — digite o e-mail abaixo.</p> : orgaos.map((o) => (
            <label key={o.id} className={`cdp-destino ${marcados[o.id] ? "on" : ""}`}>
              <input type="checkbox" checked={!!marcados[o.id]} onChange={(e) => setMarcados({ ...marcados, [o.id]: e.target.checked })} />
              <span style={{ flex: 1 }}><b>{o.nome}</b><br /><span className="cdp-sub">{o.email}</span></span>
            </label>
          ))}
        </div>
        <label className="cdp-campo" style={{ marginTop: 10 }}>Outro e-mail (opcional — separe por vírgula)<input className="cdp-input" value={outros} onChange={(e) => setOutros(e.target.value)} placeholder="nome@orgao.gov.br" /></label>
        {erro ? <div className="cdp-erro" style={{ marginTop: 10 }}>{erro}</div> : null}
        <div className="cdp-acoes" style={{ marginTop: 12 }}>
          <button className="cdp-btn" disabled={enviando} onClick={() => aoFechar()}>Agora não</button>
          <button className="cdp-btn cdp-btn-p" disabled={enviando} onClick={enviar}>{enviando ? "Enviando…" : "Enviar PDF"}</button>
        </div>
      </div>
    </div>
  );
}

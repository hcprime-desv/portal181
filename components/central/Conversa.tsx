"use client";
// CONVERSA AO VIVO com o denunciante (dono, 30/11/2026) — o atendimento do DD360 (`messages` do chat; WhatsApp ou chat do site):
// o que a central escreve vai para a pessoa pelo back-end (srvComando, como no painel). Visual da conversa do PetGo360.
// Texto, foto/vídeo/documento, ÁUDIO gravado na hora e localização; respostas prontas.
import React, { useEffect, useRef, useState } from "react";
import { enviarMensagem, ouvirMensagens, subirArquivo } from "@/lib/central/dados";
import type { SessaoCentral } from "@/lib/central/sessao";

const RAPIDAS = ["Pode enviar mais fotos ou um vídeo?", "Qual o endereço exato ou um ponto de referência?", "Isso ainda está acontecendo agora?", "Sua denúncia foi registrada e encaminhada ao órgão competente.", "Obrigado! Sua identidade fica em sigilo."];
const hora = (ms: any) => (Number(ms) ? new Date(Number(ms)).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "");

/** Anexo de uma mensagem do DD360 (WhatsApp, chat do site, painel) → link + tipo */
export function anexoDe(m: any): { url: string; tipo: string; nome: string } | null {
  const a = m?.attachment ?? (Array.isArray(m?.anexos) ? m.anexos[0] : null);
  const url = a?.src ?? a?.url ?? a?.link ?? m?.file ?? m?.midia ?? "";
  if (!url) return null;
  return { url, tipo: String(a?.content_type ?? a?.type ?? a?.tipo ?? m?.type ?? m?.mime_type ?? ""), nome: String(a?.name ?? a?.nome ?? m?.nome_file ?? "arquivo") };
}
const tipoDe = (t: string, url: string) => (/image/i.test(t) || /\.(jpe?g|png|webp|gif)(\?|$)/i.test(url) ? "image" : /video/i.test(t) || /\.(mp4|webm|mov)(\?|$)/i.test(url) ? "video" : /audio|ogg|opus/i.test(t) || /\.(ogg|opus|mp3|m4a|wav)(\?|$)/i.test(url) ? "audio" : "doc");
export const ehDaCentral = (m: any) => m?.userFrom === false || m?.from_user?.id === "bot";

export function ConteudoMsg({ m }: { m: any }) {
  const a = anexoDe(m);
  const lat = m?.latitude ?? m?.location?.latitude, lng = m?.longitude ?? m?.location?.longitude;
  return (<>
    {a ? (() => {
      const tp = tipoDe(a.tipo, a.url);
      if (tp === "image") return <a href={a.url} target="_blank" rel="noreferrer"><img src={a.url} alt="" className="cdp-midia" /></a>;
      if (tp === "video") return <video src={a.url} controls className="cdp-midia" />;
      if (tp === "audio") return <audio src={a.url} controls style={{ width: 260, maxWidth: "100%" }} />;
      return <a href={a.url} target="_blank" rel="noreferrer" className="cdp-doc">📄 {a.nome}</a>;
    })() : null}
    {lat != null && lng != null ? <a href={`https://maps.google.com/?q=${lat},${lng}`} target="_blank" rel="noreferrer" className="cdp-doc">📍 Localização enviada</a> : null}
    {String(m?.body ?? "").trim() ? <div style={{ whiteSpace: "pre-wrap", marginTop: a ? 6 : 0 }}>{String(m.body).replace(/\*/g, "")}</div> : null}
  </>);
}

export function Conversa({ chat, sessao, encerrado }: { chat: any; sessao: SessaoCentral; encerrado: boolean }) {
  const [msgs, setMsgs] = useState<any[]>([]);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState("");
  const [erro, setErro] = useState("");
  const [gravando, setGravando] = useState<{ rec: MediaRecorder; inicio: number } | null>(null);
  const [, tique] = useState(0);
  const fim = useRef<HTMLDivElement>(null);
  const arquivo = useRef<HTMLInputElement>(null);

  useEffect(() => ouvirMensagens(String(chat.id), setMsgs), [chat.id]);
  useEffect(() => { fim.current?.scrollIntoView({ block: "end" }); }, [msgs.length]);
  useEffect(() => { if (!gravando) return; const t = setInterval(() => tique((n) => n + 1), 500); return () => clearInterval(t); }, [gravando]);

  const enviar = async (m: { body?: string; attachment?: any }) => {
    setErro("");
    try { await enviarMensagem(chat, sessao, m); } catch (e: any) { setErro(e?.message || String(e)); }
  };
  const enviarTexto = async () => { const t = texto.trim(); if (!t) return; setTexto(""); await enviar({ body: t }); };
  const subirEEnviar = async (blob: Blob, nome: string, mime: string) => {
    setEnviando(nome);
    try { const url = await subirArquivo(blob, nome); await enviar({ body: "", attachment: { src: url, url, name: nome, nome, content_type: mime, type: mime } }); }
    catch (e: any) { setErro("Não foi possível enviar o arquivo: " + (e?.message || e)); }
    finally { setEnviando(""); }
  };
  const escolheu = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fs = Array.from(e.target.files ?? []); e.target.value = "";
    for (const f of fs) { if (f.size > 64 * 1024 * 1024) { setErro(`${f.name}: arquivo maior que 64 MB.`); continue; } await subirEEnviar(f, f.name, f.type || "application/octet-stream"); }
  };
  const gravar = async () => {
    setErro("");
    if (gravando) { gravando.rec.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const tipo = ["audio/ogg;codecs=opus", "audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) => (window as any).MediaRecorder?.isTypeSupported?.(t)) || "";
      const rec = new MediaRecorder(stream, tipo ? { mimeType: tipo } : undefined);
      const partes: Blob[] = [];
      rec.ondataavailable = (ev) => ev.data.size && partes.push(ev.data);
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop()); setGravando(null);
        const mime = (rec.mimeType || "audio/webm").split(";")[0];
        const blob = new Blob(partes, { type: mime });
        if (blob.size > 800) await subirEEnviar(blob, `audio-${Date.now()}.${mime.includes("ogg") ? "ogg" : mime.includes("mp4") ? "m4a" : "webm"}`, mime);
      };
      rec.start(); setGravando({ rec, inicio: Date.now() });
    } catch { setErro("Não foi possível usar o microfone (permita o acesso no navegador)."); }
  };
  const localMeu = () => {
    if (!navigator.geolocation) { setErro("Navegador sem localização."); return; }
    navigator.geolocation.getCurrentPosition((p) => void enviar({ body: `📍 https://maps.google.com/?q=${p.coords.latitude},${p.coords.longitude}` }), () => setErro("Não foi possível obter a localização."), { enableHighAccuracy: true, timeout: 15000 });
  };
  const segundos = gravando ? Math.floor((Date.now() - gravando.inicio) / 1000) : 0;

  return (
    <div className="cdp-conversa">
      <div className="cdp-msgs">
        <div className="cdp-rot" style={{ marginBottom: 10 }}>CONVERSA COM O DENUNCIANTE <span style={{ fontWeight: 600 }}>· anônimo</span></div>
        {!msgs.length ? <p className="cdp-sub">Nenhuma mensagem nesta conversa.</p> : null}
        {msgs.map((m) => {
          const meu = ehDaCentral(m);
          return (
            <div key={m.id} className={`cdp-bolha ${meu ? "eu" : ""}`}>
              <ConteudoMsg m={m} />
              <div className="cdp-bolha-rodape">{meu ? (m.from_user?.nome || "Central") : "Denunciante"} · {hora(m.created_at)}</div>
            </div>
          );
        })}
        <div ref={fim} />
      </div>
      {encerrado ? <div className="cdp-compor"><p className="cdp-sub" style={{ margin: 0 }}>Atendimento encerrado — a conversa fica só para consulta.</p></div> : (
        <div className="cdp-compor">
          <div className="cdp-chips" style={{ marginBottom: 8 }}>{RAPIDAS.map((r) => <button key={r} className="cdp-chip" onClick={() => setTexto(r)}>{r}</button>)}</div>
          {erro ? <div className="cdp-erro">{erro}</div> : null}
          {enviando ? <div className="cdp-sub" style={{ marginBottom: 6 }}>Enviando {enviando}…</div> : null}
          {gravando ? (
            <div className="cdp-linha cdp-gravando">
              <span><span className="cdp-rec" /> Gravando áudio… {Math.floor(segundos / 60)}:{String(segundos % 60).padStart(2, "0")}</span>
              <button className="cdp-btn cdp-btn-p" onClick={gravar}>■ Parar e enviar</button>
            </div>
          ) : (
            <div className="cdp-linha" style={{ gap: 8 }}>
              <input ref={arquivo} type="file" multiple hidden accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.txt" onChange={escolheu} />
              <button className="cdp-icone" title="Foto, vídeo, áudio ou documento" onClick={() => arquivo.current?.click()}>📎</button>
              <button className="cdp-icone" title="Enviar a minha localização" onClick={localMeu}>📍</button>
              <textarea className="cdp-input cdp-texto" rows={1} placeholder="Escreva para o denunciante…" title="Enter envia · Shift+Enter quebra a linha" value={texto}
                onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void enviarTexto(); } }} />
              {texto.trim() ? <button className="cdp-btn cdp-btn-p" onClick={enviarTexto}>Enviar</button> : <button className="cdp-icone cdp-mic" title="Gravar áudio" onClick={gravar}>🎤</button>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

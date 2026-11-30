"use client";
// RELATÓRIOS da central (dono, 30/11/2026): lista filtrável (período, natureza, município, canal, situação, texto) e exportação
// para Excel/CSV e impressão (PDF pelo navegador). Mesmas coleções do DD360. Nada de quem denunciou (anônimo).
import React, { useEffect, useMemo, useState } from "react";
import { COR_ETAPA, ROTULO_ETAPA, canalDo, etapaDoCaso, juntarCasos, lugarDo, naturezaDo, ouvirAtendimentos, ouvirDenuncias, recebidoEm, type Caso, type Etapa } from "@/lib/central/dados";

const data = (ms: any) => (Number(ms) ? new Date(Number(ms)).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "");
const iso = (d: Date) => d.toISOString().slice(0, 10);
const esc = (s: any) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
const enviadoPara = (c: Caso) => [...new Set((c.denuncia?.envios_email ?? []).flatMap((e: any) => e.destinos?.length ? e.destinos : e.emails ?? []))].join(", ");

export default function Relatorios() {
  const [chats, setChats] = useState<any[]>([]);
  const [dens, setDens] = useState<any[]>([]);
  useEffect(() => { const a = ouvirAtendimentos(setChats), b = ouvirDenuncias(365, setDens); return () => { a(); b(); }; }, []);
  const hoje = new Date();
  const [de, setDe] = useState(iso(new Date(hoje.getTime() - 30 * 864e5)));
  const [ate, setAte] = useState(iso(hoje));
  const [natureza, setNatureza] = useState("");
  const [municipio, setMunicipio] = useState("");
  const [canal, setCanal] = useState("");
  const [situacao, setSituacao] = useState<"" | Etapa>("");
  const [texto, setTexto] = useState("");
  const todos = useMemo(() => juntarCasos(chats, dens), [chats, dens]);
  const opcoes = (f: (c: Caso) => string) => [...new Set(todos.map(f).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const ini = new Date(`${de}T00:00:00`).getTime(), fim = new Date(`${ate}T23:59:59`).getTime();
  const linhas = useMemo(() => todos
    .filter((c) => recebidoEm(c) >= ini && recebidoEm(c) <= fim)
    .filter((c) => !natureza || naturezaDo(c) === natureza)
    .filter((c) => !municipio || (c.denuncia?.local?.municipio ?? "") === municipio)
    .filter((c) => !canal || canalDo(c) === canal)
    .filter((c) => !situacao || etapaDoCaso(c) === situacao)
    .filter((c) => !texto.trim() || [c.id, c.denuncia?.relato, lugarDo(c)].join(" ").toLowerCase().includes(texto.trim().toLowerCase()))
    .sort((a, b) => recebidoEm(b) - recebidoEm(a)), [todos, ini, fim, natureza, municipio, canal, situacao, texto]);

  const colunas: [string, (c: Caso) => string][] = [
    ["Protocolo", (c) => c.id], ["Recebida", (c) => data(recebidoEm(c))], ["Canal", canalDo], ["Natureza", naturezaDo],
    ["Município", (c) => [c.denuncia?.local?.municipio, c.denuncia?.local?.uf].filter(Boolean).join("/")], ["Bairro", (c) => c.denuncia?.local?.bairro ?? ""],
    ["Situação", (c) => ROTULO_ETAPA[etapaDoCaso(c)]], ["Atendente", (c) => c.chat?.nome_agente ?? c.denuncia?.assumido_por ?? ""], ["Enviada para", enviadoPara],
    ["Relato", (c) => String(c.denuncia?.relato ?? "").replace(/\s+/g, " ")],
  ];
  const exportarCsv = () => {
    const q = (s: string) => `"${String(s).replace(/"/g, '""')}"`;
    const csv = [colunas.map(([t]) => q(t)).join(";"), ...linhas.map((c) => colunas.map(([, f]) => q(f(c))).join(";"))].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `denuncias_${de}_a_${ate}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const imprimir = () => {
    const w = window.open("", "_blank"); if (!w) return;
    w.document.write(`<html><head><meta charset="utf-8"><title>Relatório de denúncias</title><style>body{font-family:Arial,sans-serif;padding:20px;font-size:11px}table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #ddd;padding:5px;text-align:left;vertical-align:top}th{background:#f1f5f9}</style></head><body>
      <h2>Relatório de denúncias — ${esc(de.split("-").reverse().join("/"))} a ${esc(ate.split("-").reverse().join("/"))}</h2><p>${linhas.length} denúncia(s) · documento sigiloso</p>
      <table><tr>${colunas.map(([t]) => `<th>${esc(t)}</th>`).join("")}</tr>${linhas.map((c) => `<tr>${colunas.map(([, f]) => `<td>${esc(f(c))}</td>`).join("")}</tr>`).join("")}</table>
      <script>setTimeout(()=>print(),500)</script></body></html>`);
    w.document.close();
  };
  const sel = (v: string, set: (s: any) => void, rot: string, ops: string[]) => (
    <label className="cdp-campo">{rot}<select className="cdp-input" value={v} onChange={(e) => set(e.target.value)}><option value="">Todos</option>{ops.map((o) => <option key={o} value={o}>{o}</option>)}</select></label>
  );
  return (<>
    <div className="cdp-linha" style={{ marginBottom: 12 }}>
      <h2>Relatórios <span className="cdp-sub" style={{ fontWeight: 600 }}>· {linhas.length} denúncia(s)</span></h2>
      <div className="cdp-acoes"><button className="cdp-btn" onClick={imprimir}>🖨 Imprimir / PDF</button><button className="cdp-btn cdp-btn-p" onClick={exportarCsv}>⬇ Excel (CSV)</button></div>
    </div>
    <div className="cdp-card cdp-bloco" style={{ marginBottom: 12 }}>
      <div className="cdp-filtros">
        <label className="cdp-campo">De<input type="date" className="cdp-input" value={de} onChange={(e) => setDe(e.target.value)} /></label>
        <label className="cdp-campo">Até<input type="date" className="cdp-input" value={ate} onChange={(e) => setAte(e.target.value)} /></label>
        {sel(natureza, setNatureza, "Natureza", opcoes(naturezaDo))}
        {sel(municipio, setMunicipio, "Município", opcoes((c) => c.denuncia?.local?.municipio ?? ""))}
        {sel(canal, setCanal, "Canal", opcoes(canalDo))}
        <label className="cdp-campo">Situação<select className="cdp-input" value={situacao} onChange={(e) => setSituacao(e.target.value as any)}><option value="">Todas</option>{(Object.keys(ROTULO_ETAPA) as Etapa[]).map((e) => <option key={e} value={e}>{ROTULO_ETAPA[e]}</option>)}</select></label>
      </div>
      <input className="cdp-input" placeholder="🔍 Protocolo ou palavra do relato…" value={texto} onChange={(e) => setTexto(e.target.value)} />
    </div>
    <div className="cdp-card" style={{ overflow: "auto" }}>
      <table className="cdp-tabela">
        <thead><tr>{colunas.slice(0, 9).map(([t]) => <th key={t}>{t}</th>)}</tr></thead>
        <tbody>
          {!linhas.length ? <tr><td colSpan={9} className="cdp-sub" style={{ padding: 20 }}>Nenhuma denúncia com esses filtros.</td></tr> : linhas.map((c) => {
            const e = etapaDoCaso(c);
            return (
              <tr key={c.id}>
                {colunas.slice(0, 9).map(([t, f]) => <td key={t}>{t === "Situação" ? <span className="cdp-pill" style={{ background: COR_ETAPA[e] + "22", color: COR_ETAPA[e] }}>{f(c)}</span> : f(c) || <span className="cdp-fraco">—</span>}</td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </>);
}

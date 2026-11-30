"use client";
// DASHBOARD da central (dono, 30/11/2026) — no molde do Dashboard do DD360 (apps/dd360/.../dashboard/Dashboard.tsx): período,
// exportação, 4 KPIs (total, no prazo, finalizadas, resolutividade), roscas/pizzas de prazo, tramitação e resolutividade, Top 10
// naturezas e municípios, e mais: por dia, por canal e por hora. Peças do KIT DE DASHBOARD comum (components/admin/Graficos.tsx,
// cópia de packages/components/src/dashboard/svg.tsx — sem biblioteca) + a pizza cheia daqui. Mesmas coleções do DD360.
import React, { useEffect, useMemo, useState } from "react";
import { BarrasSvg, CartaoKpiDash, RoscaSvg, SERIES_DASH } from "@/components/admin/Graficos";
import { canalDo, etapaDoCaso, juntarCasos, naturezaDo, ouvirAtendimentos, ouvirDenuncias, recebidoEm, type Caso } from "@/lib/central/dados";

/** Prazo para a denúncia ser ENCAMINHADA (horas desde que chegou) — o mesmo da etapa "análise" da Central DD (72 h). */
const PRAZO_HORAS = 72;
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "—");

function top(casos: Caso[], f: (c: Caso) => string, n = 10) {
  const m = new Map<string, number>();
  for (const c of casos) { const k = f(c).trim(); if (k) m.set(k, (m.get(k) ?? 0) + 1); }
  const o = [...m.entries()].sort((a, b) => b[1] - a[1]);
  const lista = o.slice(0, n).map(([nome, valor]) => ({ nome, valor }));
  const resto = o.slice(n).reduce((s, [, v]) => s + v, 0);
  return resto ? [...lista, { nome: "Outros", valor: resto, cor: "#94A3B8" }] : lista;
}

/** Pizza CHEIA em SVG (o DD360 usa pizza e rosca) — fatias com a dica ao passar o mouse e a legenda com valor e %. */
function PizzaSvg({ dados, tamanho = 180 }: { dados: { nome: string; valor: number; cor?: string }[]; tamanho?: number }) {
  const vis = dados.map((d, i) => ({ ...d, cor: d.cor || SERIES_DASH[i % SERIES_DASH.length] })).filter((d) => d.valor > 0);
  const total = vis.reduce((s, d) => s + d.valor, 0);
  if (!total) return <div style={{ fontSize: 13, opacity: 0.7, textAlign: "center", padding: "28px 0" }}>Sem dados no período.</div>;
  let ang = -Math.PI / 2;
  const fatias = vis.map((d) => {
    const a = (d.valor / total) * Math.PI * 2, x1 = 50 + 48 * Math.cos(ang), y1 = 50 + 48 * Math.sin(ang);
    ang += a;
    const x2 = 50 + 48 * Math.cos(ang), y2 = 50 + 48 * Math.sin(ang);
    const caminho = vis.length === 1 ? "M50 2 A48 48 0 1 1 49.99 2 Z" : `M50 50 L${x1} ${y1} A48 48 0 ${a > Math.PI ? 1 : 0} 1 ${x2} ${y2} Z`;
    return { ...d, caminho };
  });
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14 }}>
      <svg viewBox="0 0 100 100" width={tamanho} height={tamanho} role="img" aria-label={vis.map((d) => `${d.nome}: ${d.valor}`).join(", ")} style={{ margin: "0 auto" }}>
        {fatias.map((f) => <path key={f.nome} d={f.caminho} fill={f.cor} stroke="var(--cdp-card)" strokeWidth={1.2}><title>{`${f.nome}: ${f.valor} (${pct(f.valor, total)})`}</title></path>)}
      </svg>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, flex: "1 1 150px", display: "grid", gap: 7 }}>
        {vis.map((d) => (
          <li key={d.nome} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: d.cor, flexShrink: 0 }} />
            <span style={{ flex: 1, minWidth: 0, opacity: 0.85, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={d.nome}>{d.nome}</span>
            <b style={{ fontVariantNumeric: "tabular-nums" }}>{d.valor.toLocaleString("pt-BR")}</b>
            <span style={{ width: 36, textAlign: "right", fontSize: 12, opacity: 0.75 }}>{pct(d.valor, total)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
const Cartao = ({ titulo, sub, children }: { titulo: string; sub?: string; children: React.ReactNode }) => (
  <div className="cdp-card cdp-bloco"><div className="cdp-linha" style={{ marginBottom: 12 }}><div className="cdp-rot" style={{ margin: 0 }}>{titulo.toUpperCase()}</div>{sub ? <span className="cdp-fraco">{sub}</span> : null}</div>{children}</div>
);

export default function Dashboard() {
  const hoje = new Date();
  const [de, setDe] = useState(iso(new Date(hoje.getFullYear(), hoje.getMonth(), 1)));
  const [ate, setAte] = useState(iso(new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0)));
  const [chats, setChats] = useState<any[]>([]);
  const [dens, setDens] = useState<any[]>([]);
  useEffect(() => { const a = ouvirAtendimentos(setChats), b = ouvirDenuncias(400, setDens); return () => { a(); b(); }; }, []);
  const ini = new Date(`${de}T00:00:00`).getTime(), fim = new Date(`${ate}T23:59:59`).getTime();
  const casos = useMemo(() => juntarCasos(chats, dens).filter((c) => recebidoEm(c) >= ini && recebidoEm(c) <= fim), [chats, dens, ini, fim]);

  const d = useMemo(() => {
    const total = casos.length, agora = Date.now();
    const etapa = casos.map((c) => ({ c, e: etapaDoCaso(c) }));
    const finais = etapa.filter((x) => x.e === "concluida" || x.e === "arquivada");
    const encaminhadas = etapa.filter((x) => x.e === "encaminhada");
    const abertas = etapa.filter((x) => x.e === "nova" || x.e === "em_analise");
    const atrasadas = abertas.filter((x) => (agora - recebidoEm(x.c)) / 36e5 > PRAZO_HORAS).length;
    const noPrazo = total - atrasadas;
    // série diária do período (no máximo 31 pontos) — o pulso dos cartões
    const dias = Math.max(1, Math.min(31, Math.ceil((fim - ini) / 864e5)));
    const inicioSerie = Math.max(ini, fim + 1 - dias * 864e5); // do 1º dia do período (até 31 dias)
    const porDia = Array.from({ length: dias }, (_, i) => { const a = inicioSerie + i * 864e5; return { a, n: casos.filter((c) => recebidoEm(c) >= a && recebidoEm(c) < a + 864e5).length }; });
    const fimDe = (lista: typeof etapa) => porDia.map(({ a }) => lista.filter((x) => recebidoEm(x.c) >= a && recebidoEm(x.c) < a + 864e5).length);
    return {
      total, noPrazo, atrasadas, finais: finais.length, resolvidas: finais.length + encaminhadas.length,
      conta: (e: string) => etapa.filter((x) => x.e === e).length,
      porDia, serieFinais: fimDe(finais), serieResolvidas: fimDe([...finais, ...encaminhadas]),
      // SITUAÇÕES (cartões em degradê com o pulso dos ÚLTIMOS 14 DIAS — como o painel do /admin)
      situacoes: (["nova", "em_analise", "encaminhada", "concluida", "arquivada"] as const).map((e) => {
        const lista = etapa.filter((x) => x.e === e);
        const ini14 = new Date(); ini14.setHours(0, 0, 0, 0); const base = ini14.getTime() - 13 * 864e5;
        const serie14 = Array.from({ length: 14 }, (_, i) => lista.filter((x) => recebidoEm(x.c) >= base + i * 864e5 && recebidoEm(x.c) < base + (i + 1) * 864e5).length);
        return { e, n: lista.length, serie14, ult14: serie14.reduce((a, b) => a + b, 0) };
      }),
      porHora: Array.from({ length: 24 }, (_, h) => ({ nome: `${h}h`, valor: casos.filter((c) => new Date(recebidoEm(c)).getHours() === h).length })),
    };
  }, [casos, ini, fim]);

  const exportar = () => {
    const q = (s: any) => `"${String(s ?? "").replace(/"/g, '""')}"`;
    const linhas = [["Protocolo", "Recebida", "Canal", "Natureza", "Município", "Situação"].map(q).join(";"),
      ...casos.map((c) => [c.id, new Date(recebidoEm(c)).toLocaleString("pt-BR"), canalDo(c), naturezaDo(c), c.denuncia?.local?.municipio ?? "", etapaDoCaso(c)].map(q).join(";"))];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + linhas.join("\r\n")], { type: "text/csv;charset=utf-8" }));
    a.download = `dashboard_denuncias_${de}_a_${ate}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const serie = d.porDia.map((x) => x.n);

  return (<>
    <div className="cdp-linha" style={{ marginBottom: 12, flexWrap: "wrap", gap: 10 }}>
      <h2>Dashboard <span className="cdp-sub" style={{ fontWeight: 600 }}>· denúncias do período</span></h2>
      <div style={{ display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap" }}>
        <label className="cdp-campo">De<input type="date" className="cdp-input" value={de} onChange={(e) => setDe(e.target.value)} /></label>
        <label className="cdp-campo">Até<input type="date" className="cdp-input" value={ate} onChange={(e) => setAte(e.target.value)} /></label>
        <button className="cdp-btn cdp-btn-p" onClick={exportar} style={{ height: 40 }}>⬇ Excel (CSV)</button>
      </div>
    </div>

    <div className="cdp-kpis" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
      <CartaoKpiDash rotulo="Total de denúncias" valor={d.total.toLocaleString("pt-BR")} detalhe={`${d.conta("nova")} novas esperando`} gradiente="azul" icone={<span style={{ fontSize: 20 }}>📄</span>} serie={serie} />
      <CartaoKpiDash rotulo="No prazo" valor={d.noPrazo.toLocaleString("pt-BR")} detalhe={`${pct(d.noPrazo, d.total)} do total · ${d.atrasadas} atrasada(s)`} gradiente="agua" icone={<span style={{ fontSize: 20 }}>⏱️</span>} serie={serie} />
      <CartaoKpiDash rotulo="Finalizadas" valor={d.finais.toLocaleString("pt-BR")} detalhe={`concluídas e arquivadas · ${pct(d.finais, d.total)}`} gradiente="roxo" icone={<span style={{ fontSize: 20 }}>✅</span>} serie={d.serieFinais} />
      <CartaoKpiDash rotulo="Taxa de resolutividade" valor={pct(d.resolvidas, d.total)} detalhe="encaminhadas + finalizadas" gradiente="laranja" icone={<span style={{ fontSize: 20 }}>🎯</span>} serie={d.serieResolvidas} />
    </div>

    <div className="cdp-kpis" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))" }}>
      {d.situacoes.map(({ e, n, serie14, ult14 }) => {
        const [rot, grad, ic] = ({ nova: ["Novas", "vermelho", "🆕"], em_analise: ["Em análise", "indigo", "🔎"], encaminhada: ["Encaminhadas", "agua", "📨"], concluida: ["Concluídas", "limao", "✔️"], arquivada: ["Arquivadas", "cinza", "🗄️"] } as const)[e];
        return <CartaoKpiDash key={e} rotulo={rot} valor={n.toLocaleString("pt-BR")} detalhe={`${ult14} nos últimos 14 dias`} gradiente={grad} icone={<span style={{ fontSize: 18 }}>{ic}</span>} serie={serie14} />;
      })}
    </div>

    <div className="cdp-grade3">
      <Cartao titulo="Situação do prazo" sub={`${PRAZO_HORAS} h para encaminhar`}>
        <RoscaSvg dados={[{ nome: "No prazo", valor: d.noPrazo, cor: "#1baf7a" }, { nome: "Atrasadas", valor: d.atrasadas, cor: "#e34948" }]} centro={{ valor: pct(d.noPrazo, d.total), rotulo: "no prazo" }} />
      </Cartao>
      <Cartao titulo="Tramitação atual">
        <PizzaSvg dados={[{ nome: "Nova", valor: d.conta("nova"), cor: "#e34948" }, { nome: "Em análise", valor: d.conta("em_analise"), cor: "#eda100" }, { nome: "Encaminhada", valor: d.conta("encaminhada"), cor: "#2a78d6" }, { nome: "Concluída", valor: d.conta("concluida"), cor: "#1baf7a" }, { nome: "Arquivada", valor: d.conta("arquivada"), cor: "#94A3B8" }]} />
      </Cartao>
      <Cartao titulo="Resolutividade total">
        <RoscaSvg dados={[{ nome: "Resolvidas", valor: d.resolvidas, cor: "#1baf7a" }, { nome: "Em aberto", valor: d.total - d.resolvidas, cor: "#eb6834" }]} centro={{ valor: pct(d.resolvidas, d.total), rotulo: "resolvidas" }} />
      </Cartao>
    </div>

    <div className="cdp-grade2" style={{ marginTop: 12 }}>
      <Cartao titulo="Top 10 naturezas"><PizzaSvg dados={top(casos, (c) => c.denuncia?.dados?.natureza ?? (c.chat ? "Em atendimento (sem registro)" : ""))} /></Cartao>
      <Cartao titulo="Top 10 municípios"><PizzaSvg dados={top(casos, (c) => [c.denuncia?.local?.municipio, c.denuncia?.local?.uf].filter(Boolean).join("/") || (c.denuncia ? "Não informado" : ""))} /></Cartao>
    </div>

    <div style={{ marginTop: 12 }}>
      <Cartao titulo="Denúncias por dia" sub={`${new Date(ini).toLocaleDateString("pt-BR")} a ${new Date(fim).toLocaleDateString("pt-BR")}`}>
        <BarrasSvg dados={d.porDia.map((x) => ({ nome: `${new Date(x.a).getDate()}/${new Date(x.a).getMonth() + 1}`, valor: x.n }))} cor="#2a78d6" altura={220} />
      </Cartao>
    </div>

    <div className="cdp-grade2" style={{ marginTop: 12 }}>
      <Cartao titulo="Por canal"><RoscaSvg dados={top(casos, canalDo, 6)} centro={{ rotulo: "denúncias" }} /></Cartao>
      <Cartao titulo="Por hora do dia" sub="quando as denúncias chegam"><BarrasSvg dados={d.porHora} cor="#4a3aa7" altura={200} /></Cartao>
    </div>
  </>);
}

"use client";
// INDICADORES da central (dono, 30/11/2026): números do período e as denúncias por dia, natureza, município, canal e situação —
// a partir das MESMAS coleções do DD360 (atendimentos e denúncias). Barras simples, uma cor por gráfico, valores escritos.
import React, { useEffect, useMemo, useState } from "react";
import { COR_ETAPA, ROTULO_ETAPA, canalDo, etapaDoCaso, juntarCasos, ouvirAtendimentos, ouvirDenuncias, recebidoEm, type Etapa } from "@/lib/central/dados";

const PERIODOS = [[7, "7 dias"], [30, "30 dias"], [90, "90 dias"]] as const;
function contarPor<T>(l: T[], f: (x: T) => string, max = 8): [string, number][] {
  const m = new Map<string, number>();
  for (const x of l) { const k = f(x) || "Não informado"; m.set(k, (m.get(k) ?? 0) + 1); }
  const o = [...m.entries()].sort((a, b) => b[1] - a[1]);
  if (o.length <= max) return o;
  return [...o.slice(0, max - 1), ["Outros", o.slice(max - 1).reduce((s, [, n]) => s + n, 0)]];
}
function Barras({ titulo, itens, cor }: { titulo: string; itens: [string, number][]; cor: string }) {
  const max = Math.max(1, ...itens.map(([, n]) => n));
  return (
    <div className="cdp-card cdp-bloco">
      <div className="cdp-rot">{titulo.toUpperCase()}</div>
      {!itens.length ? <p className="cdp-sub">Sem dados no período.</p> : itens.map(([k, n]) => (
        <div key={k} className="cdp-barra-l" title={`${k}: ${n}`}><span className="cdp-corta" style={{ margin: 0 }}>{k}</span><span className="cdp-trilho"><i style={{ width: `${(n / max) * 100}%`, background: cor }} /></span><b>{n}</b></div>
      ))}
    </div>
  );
}

export default function Indicadores() {
  const [dias, setDias] = useState<number>(30);
  const [chats, setChats] = useState<any[]>([]);
  const [dens, setDens] = useState<any[]>([]);
  useEffect(() => { const a = ouvirAtendimentos(setChats), b = ouvirDenuncias(90, setDens); return () => { a(); b(); }; }, []);
  const desde = Date.now() - dias * 864e5;
  const casos = useMemo(() => juntarCasos(chats, dens).filter((c) => recebidoEm(c) >= desde), [chats, dens, desde]);
  const conta = (e: Etapa) => casos.filter((c) => etapaDoCaso(c) === e).length;
  const enviadas = casos.filter((c) => (c.denuncia?.envios_email ?? []).length).length;
  const esperas = casos.map((c) => Number(c.chat?.assumido_em) - Number(c.chat?.created_at)).filter((n) => n > 0);
  const espera = esperas.length ? esperas.reduce((a, b) => a + b, 0) / esperas.length / 60000 : null;
  const porDia = useMemo(() => {
    const n = Math.min(dias, 30), hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    return Array.from({ length: n }, (_, i) => {
      const ini = hoje.getTime() - (n - 1 - i) * 864e5;
      return { d: new Date(ini), n: casos.filter((c) => recebidoEm(c) >= ini && recebidoEm(c) < ini + 864e5).length };
    });
  }, [casos, dias]);
  const maxDia = Math.max(1, ...porDia.map((x) => x.n));
  const kpis: [string, string, string][] = [
    ["Recebidas", String(casos.length), "#2563EB"], ["Encaminhadas por e-mail", String(enviadas), "#06B197"],
    ["Arquivadas (trote/repetida)", String(conta("arquivada")), "#94A3B8"], ["Tempo até atender", espera == null ? "—" : espera < 60 ? `${Math.round(espera)} min` : `${(espera / 60).toFixed(1)} h`, "#F59E0B"],
  ];
  return (<>
    <div className="cdp-linha" style={{ marginBottom: 12 }}>
      <h2>Indicadores</h2>
      <div className="cdp-chips">{PERIODOS.map(([n, r]) => <button key={n} className={`cdp-chip ${dias === n ? "on" : ""}`} onClick={() => setDias(n)}>{r}</button>)}</div>
    </div>
    <div className="cdp-kpis">
      {kpis.map(([t, v, c]) => <div key={t} className="cdp-kpi" style={{ background: `linear-gradient(135deg, ${c}22, var(--cdp-card) 70%)` }}><div className="cdp-sub">{t}</div><div className="cdp-kpi-v">{v}</div><div style={{ color: c, fontWeight: 700, fontSize: 12.5 }}>últimos {dias} dias</div></div>)}
    </div>
    <div className="cdp-card cdp-bloco" style={{ marginBottom: 12 }}>
      <div className="cdp-rot">RECEBIDAS POR DIA</div>
      <div className="cdp-colunas">
        {porDia.map(({ d, n }) => (
          <div key={d.getTime()} title={`${d.toLocaleDateString("pt-BR")}: ${n}`}>
            {n ? <span style={{ fontSize: 10, fontWeight: 700, color: "var(--cdp-sub)" }}>{n}</span> : null}
            <i style={{ height: `${(n / maxDia) * 100}%` }} /><span>{d.getDate()}/{d.getMonth() + 1}</span>
          </div>
        ))}
      </div>
    </div>
    <div className="cdp-grade2">
      <Barras titulo="Por natureza" itens={contarPor(casos, (c) => c.denuncia?.dados?.natureza ?? (c.chat ? "Em atendimento (sem registro)" : ""))} cor="#2563EB" />
      <Barras titulo="Por município" itens={contarPor(casos, (c) => [c.denuncia?.local?.municipio, c.denuncia?.local?.uf].filter(Boolean).join("/"))} cor="#0EA5B7" />
      <Barras titulo="Por canal" itens={contarPor(casos, canalDo)} cor="#8B5CF6" />
      <div className="cdp-card cdp-bloco">
        <div className="cdp-rot">POR SITUAÇÃO</div>
        {(["nova", "em_analise", "encaminhada", "concluida", "arquivada"] as Etapa[]).map((e) => {
          const n = conta(e), max = Math.max(1, casos.length);
          return <div key={e} className="cdp-barra-l"><span>{ROTULO_ETAPA[e]}</span><span className="cdp-trilho"><i style={{ width: `${(n / max) * 100}%`, background: COR_ETAPA[e] }} /></span><b>{n}</b></div>;
        })}
      </div>
    </div>
  </>);
}

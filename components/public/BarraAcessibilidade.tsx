"use client";
// BARRA DE ACESSIBILIDADE + AVISO DE EMERGÊNCIA (dono, 02/12/2026 — proposta de modernização; lib/acolhimento.ts) no alto de TODAS
// as páginas públicas, em qualquer layout: "Ir para o conteúdo", A+ / A− (tamanho do texto), alto contraste e Libras (VLibras do
// gov.br, carregado só no clique), e a faixa "Emergência agora? Ligue 190/193" (os números viram links de ligação). As escolhas
// de texto/contraste ficam só neste navegador. Liga/desliga em /admin → Configuração → Acessibilidade, segurança e assistente.
import { useEffect, useState } from "react";
import { AlertTriangle, Contrast, Hand, Minus, Plus } from "lucide-react";
import { useConfiguracao } from "./AoVivo";
import { avisoEmergencia } from "@/lib/acolhimento";
import { SeletorIdioma, useIdioma } from "./Idioma";

const CHAVE_FONTE = "a11y-fonte";
const CHAVE_CONTRASTE = "a11y-contraste";
const PASSOS = [90, 100, 112, 125, 140];

function aplicar(fonte: number, contraste: boolean) {
  const h = document.documentElement;
  h.style.fontSize = fonte === 100 ? "" : `${fonte}%`;
  if (contraste) h.setAttribute("data-contraste", "alto"); else h.removeAttribute("data-contraste");
}

/** Texto do aviso com os números de 3 dígitos (190, 193, 181…) como links de ligação. */
function AvisoComLinks({ texto }: { texto: string }) {
  const partes = texto.split(/(\b\d{3}\b)/);
  return <>{partes.map((p, i) => (/^\d{3}$/.test(p) ? <a key={i} href={`tel:${p}`}>{p}</a> : <span key={i}>{p}</span>))}</>;
}

function carregarVLibras() {
  if (document.getElementById("vlibras-script")) {
    (document.querySelector("[vw-access-button]") as HTMLElement | null)?.click();
    return;
  }
  const div = document.createElement("div");
  div.setAttribute("vw", ""); div.className = "enabled";
  div.innerHTML = '<div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>';
  document.body.appendChild(div);
  const s = document.createElement("script");
  s.id = "vlibras-script"; s.src = "https://vlibras.gov.br/app/vlibras-plugin.js";
  s.onload = () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      new (window as any).VLibras.Widget("https://vlibras.gov.br/app");
      setTimeout(() => (document.querySelector("[vw-access-button]") as HTMLElement | null)?.click(), 800);
    } catch { /* sem o plugin */ }
  };
  document.body.appendChild(s);
}

export default function BarraAcessibilidade() {
  const c = useConfiguracao();
  const { t, idioma } = useIdioma();
  const [fonte, setFonte] = useState(100);
  const [contraste, setContraste] = useState(false);
  useEffect(() => {
    try {
      const f = Number(localStorage.getItem(CHAVE_FONTE)) || 100;
      const ct = localStorage.getItem(CHAVE_CONTRASTE) === "1";
      setFonte(f); setContraste(ct); aplicar(f, ct);
    } catch { /* sem localStorage */ }
  }, []);
  const mudarFonte = (d: number) => {
    const i = Math.max(0, Math.min(PASSOS.length - 1, PASSOS.indexOf(fonte) + d));
    const f = PASSOS[i === -1 ? 1 : i];
    setFonte(f); aplicar(f, contraste);
    try { localStorage.setItem(CHAVE_FONTE, String(f)); } catch { /* */ }
  };
  const alternarContraste = () => {
    const ct = !contraste; setContraste(ct); aplicar(fonte, ct);
    try { localStorage.setItem(CHAVE_CONTRASTE, ct ? "1" : "0"); } catch { /* */ }
  };
  // em inglês/espanhol vale o aviso padrão traduzido (o texto do /admin é escrito em português)
  const aviso = avisoEmergencia(c) && (idioma === "pt" ? avisoEmergencia(c) : t("emergencia.padrao"));
  const mostrarBarra = c.acessibilidade !== false;
  if (!mostrarBarra && !aviso) return <div className="a11y-barra"><div className="container a11y-in"><SeletorIdioma /></div></div>;
  return (
    <div className="a11y-barra" role="region" aria-label="Acessibilidade e emergência">
      <div className="container a11y-in">
        {mostrarBarra && (
          <div className="a11y-botoes">
            <a href="#conteudo" className="a11y-pular">{t("a11y.pular")}</a>
            <button type="button" onClick={() => mudarFonte(1)} aria-label={t("a11y.aumentar")}><Plus size={13} /> A</button>
            <button type="button" onClick={() => mudarFonte(-1)} aria-label={t("a11y.diminuir")}><Minus size={13} /> A</button>
            <button type="button" onClick={alternarContraste} aria-pressed={contraste}><Contrast size={13} /> {t("a11y.contraste")}</button>
            {c.vlibras !== false && <button type="button" onClick={carregarVLibras}><Hand size={13} /> {t("a11y.libras")}</button>}
          </div>
        )}
        {mostrarBarra && <SeletorIdioma />}
        {aviso && <div className="a11y-emergencia"><AlertTriangle size={14} /> <AvisoComLinks texto={aviso} /></div>}
      </div>
    </div>
  );
}

"use client";
// Idioma do site no NAVEGADOR (lib/i18n.ts): o provedor recebe o idioma que o servidor já usou; o seletor PT · EN · ES grava o cookie
// `idioma-site` (1 ano) e pede a página de novo ao servidor (router.refresh) — os textos do servidor e do navegador trocam juntos.
import { createContext, useContext, useTransition } from "react";
import { useRouter } from "next/navigation";
import { COOKIE_IDIOMA, IDIOMAS, traduzir, type ChaveTexto, type Idioma } from "@/lib/i18n";

const Ctx = createContext<Idioma>("pt");

export function IdiomaProvider({ idioma, children }: { idioma: Idioma; children: React.ReactNode }) {
  return <Ctx.Provider value={idioma}>{children}</Ctx.Provider>;
}

/** `const { t, idioma } = useIdioma(); t("menu.inicio")` — fora do provedor (admin/central) fica em português. */
export function useIdioma() {
  const idioma = useContext(Ctx);
  const t = (chave: ChaveTexto, vars?: Record<string, string | number>) => traduzir(idioma, chave, vars);
  return { idioma, t };
}

// BANDEIRAS em SVG (dono, 02/12/2026: "onde tem PT EN ES coloca as bandeiras") — o emoji de bandeira não aparece no Windows (vira
// só as letras). Inglês = Estados Unidos, espanhol = Espanha. Desenho simplificado (reconhecível no tamanho de 20 x 14).
export function Bandeira({ idioma, largura = 20 }: { idioma: Idioma; largura?: number }) {
  const p = { width: largura, height: Math.round(largura * 0.7), "aria-hidden": true, className: "bandeira" } as const;
  if (idioma === "pt") return (
    <svg viewBox="0 0 20 14" {...p}><rect width="20" height="14" fill="#009c3b" /><path d="M10 1.6 18.2 7 10 12.4 1.8 7Z" fill="#ffdf00" />
      <circle cx="10" cy="7" r="3.1" fill="#002776" /><path d="M7 6.3c2-.6 4.2-.3 6 .9" stroke="#fff" strokeWidth=".6" fill="none" /></svg>
  );
  if (idioma === "es") return (
    <svg viewBox="0 0 20 14" {...p}><rect width="20" height="14" fill="#aa151b" /><rect y="3.5" width="20" height="7" fill="#f1bf00" />
      <rect x="4.4" y="5.3" width="2.2" height="3.4" rx=".4" fill="#aa151b" /></svg>
  );
  return (
    <svg viewBox="0 0 20 14" {...p}><rect width="20" height="14" fill="#fff" />
      {[0, 2, 4, 6, 8, 10, 12].map((y) => <rect key={y} y={y * 14 / 13 * 1} width="20" height={14 / 13} fill="#b22234" />)}
      <rect width="8.6" height={14 / 13 * 7} fill="#3c3b6e" />
      {[1.4, 3.6, 5.8].map((y) => [1.4, 3.3, 5.2, 7.1].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r=".45" fill="#fff" />))}</svg>
  );
}

export function SeletorIdioma() {
  const { idioma, t } = useIdioma();
  const router = useRouter();
  const [carregando, iniciar] = useTransition();
  const escolher = (id: Idioma) => {
    if (id === idioma) return;
    document.cookie = `${COOKIE_IDIOMA}=${id}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = IDIOMAS.find((i) => i.id === id)?.html || "pt-BR";
    iniciar(() => router.refresh());
  };
  return (
    <div className="idioma-seletor" role="group" aria-label={t("a11y.idioma")} aria-busy={carregando}>
      {IDIOMAS.map((i) => (
        <button key={i.id} type="button" lang={i.html} title={i.nome} aria-label={i.nome} aria-pressed={i.id === idioma} onClick={() => escolher(i.id)}>
          <Bandeira idioma={i.id} largura={24} />
        </button>
      ))}
    </div>
  );
}

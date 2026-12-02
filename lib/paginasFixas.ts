// CABEÇALHO DAS PÁGINAS FIXAS E FUNDO DO TOPO (dono, 02/12/2026: "imagem, cor sólida ou cor degradê; uma aba para cada página fixa
// onde eu possa personalizar como nas páginas dinâmicas"). Tudo em configuracoes/geral (/admin → Configuração do site):
//   fundoTopo                 o fundo do topo da página inicial (todos os layouts) — sem ele, a imagem antiga `imagemFundoUrl`
//   paginasFixas.<secao>      chamada/título/resumo em PT · EN · ES (em branco = o texto padrão do dicionário) + o fundo do cabeçalho
//   paginasFixas.paginas      o padrão do cabeçalho das páginas DINÂMICAS (cada página pode ter o próprio fundo no cadastro dela)
// TS puro (servidor, navegador e /admin).
import { fundoCss, fundoEscuro, fundoLiso, type Fundo } from "@/lib/admin/tipos";
import type { Idioma } from "@/lib/i18n";

export type TextosCabecalho = { chamada?: string; titulo?: string; resumo?: string };
export type PaginaFixa = { pt?: TextosCabecalho; en?: TextosCabecalho; es?: TextosCabecalho; fundo?: Fundo };

/** As páginas fixas configuráveis (a ordem é a das abas no /admin). `titulo: false` = o título vem do próprio conteúdo. */
export const PAGINAS_FIXAS: { id: string; nome: string; titulo?: false }[] = [
  { id: "procurados", nome: "Procurados" },
  { id: "desaparecidos", nome: "Desaparecidos" },
  { id: "recompensas", nome: "Recompensas" },
  { id: "noticias", nome: "Notícias" },
  { id: "baralho", nome: "Baralhos", titulo: false },
  { id: "denuncie", nome: "Fazer denúncia" },
  { id: "acompanhar", nome: "Acompanhar denúncia" },
  { id: "sobre", nome: "Como funciona o 181" },
  { id: "busca", nome: "Busca" },
  { id: "paginas", nome: "Páginas (padrão)", titulo: false },
];

export const BANNER_PADRAO = "/images/hero-bg.jpg";

/** Fundo do topo da página inicial: o novo `fundoTopo` ou, para quem configurou antes, a imagem antiga. */
export function fundoDaHome(c: { fundoTopo?: Fundo; imagemFundoUrl?: string; imagemFundoCredito?: string }): Fundo {
  if (c.fundoTopo?.tipo) return c.fundoTopo;
  return c.imagemFundoUrl ? { tipo: "imagem", imagem: c.imagemFundoUrl, credito: c.imagemFundoCredito } : { tipo: "padrao" };
}
/** O `background-image` do topo (vai em `--banner` nos layouts) e o crédito da foto (só quando é foto). */
export function bannerDaHome(c: Parameters<typeof fundoDaHome>[0]) {
  const f = fundoDaHome(c);
  return { css: fundoCss(f, BANNER_PADRAO)!, credito: f.tipo === "imagem" ? f.credito || "" : "", fundo: f };
}

/** Texto do cabeçalho: o do /admin no idioma da tela (em branco → o padrão do dicionário). */
export function textoCabecalho(cfg: PaginaFixa | undefined, idioma: Idioma, campo: keyof TextosCabecalho, padrao?: string): string | undefined {
  const proprio = cfg?.[idioma]?.[campo]?.trim();
  return proprio || padrao;
}

/** Estilo do cabeçalho: imagem (com o véu de sempre), cor/degradê (sem véu, letras pela claridade) ou a imagem padrão da seção. */
export function estiloCabecalho(fundo: Fundo | undefined, imagemPadrao: string | null) {
  if (fundoLiso(fundo)) return { liso: true, escuro: fundoEscuro(fundo), css: fundoCss(fundo)! };
  const css = fundoCss(fundo, imagemPadrao);
  return { liso: false, escuro: false, css };
}

/** Textos do TOPO DA PÁGINA INICIAL (Configuração → Página inicial; `paginasFixas.inicio`) no idioma — só os preenchidos.
 *  No título, o trecho entre *asteriscos* sai em destaque (vermelho), como o "Denuncie." padrão. */
export function textosHome(c: { paginasFixas?: Record<string, PaginaFixa> }, idioma: Idioma = "pt"): TextosCabecalho {
  const t = c.paginasFixas?.inicio?.[idioma] || {};
  const limpo = (x?: string) => (x && x.trim() ? x.trim() : undefined);
  return { chamada: limpo(t.chamada), titulo: limpo(t.titulo), resumo: limpo(t.resumo) };
}

// ORDEM DO MENU DO SITE (dono, 02/12/2026: "tem como eu ordenar os menus do site?"): /admin → Configuração do site → Menu do site
// grava `ordemMenu` (lista de ids) em configuracoes/geral; components/public/Header.tsx#montarMenu segue essa ordem no topo e nos
// layouts com menu próprio. Item novo que não está na lista salva entra no fim, na ordem padrão. "Restrito" fica sempre no fim.
export const ITENS_MENU: { id: string; nome: string }[] = [
  { id: "inicio", nome: "Início" },
  { id: "procurados", nome: "Procurados" },
  { id: "desaparecidos", nome: "Desaparecidos" },
  { id: "baralhos", nome: "Baralhos" },
  { id: "recompensas", nome: "Recompensas" },
  { id: "noticias", nome: "Notícias" },
  { id: "institucional", nome: "Institucional (Como funciona e as páginas do menu)" },
];

/** Os ids na ordem salva, com os que faltarem no fim (na ordem padrão). */
export function ordemDoMenu(salva?: unknown): string[] {
  const validos = ITENS_MENU.map((i) => i.id);
  const lista = Array.isArray(salva) ? salva.filter((x): x is string => validos.includes(String(x))) : [];
  return [...new Set([...lista, ...validos])];
}

// PRIMEIRA PÁGINA DO SITE (dono, 02/12/2026): `paginaInicial` em configuracoes/geral = caminho da página ("/procurados",
// "/paginas/<slug>"...) ou vazio = a página inicial do layout. Só caminhos do PRÓPRIO site (nada de endereço externo).
export const PAGINAS_PRIMEIRA: { caminho: string; nome: string }[] = [
  { caminho: "", nome: "Início (a página inicial do layout)" },
  { caminho: "/denuncie", nome: "Fazer denúncia" },
  { caminho: "/procurados", nome: "Procurados" },
  { caminho: "/desaparecidos", nome: "Desaparecidos" },
  { caminho: "/recompensas", nome: "Recompensas" },
  { caminho: "/noticias", nome: "Notícias" },
  { caminho: "/acompanhar", nome: "Acompanhar denúncia" },
  { caminho: "/sobre", nome: "Como funciona o 181" },
];
/** Vale AGORA? Período (milissegundos; vazio = sem limite). */
export function noPeriodo(de: unknown, ate: unknown, agora = Date.now()): boolean {
  const d = Number(de) || 0, a = Number(ate) || 0;
  return (!d || agora >= d) && (!a || agora <= a);
}
/** CAMPANHA ATIVA agora (páginas dinâmicas publicadas marcadas "Campanha", dentro do período) — a que começou por último. */
export function campanhaAtiva<P extends { slug: string; campanha?: boolean; campanhaDe?: number | null; campanhaAte?: number | null }>(paginas: P[], agora = Date.now()): P | null {
  return paginas.filter((p) => p.campanha && p.slug && noPeriodo(p.campanhaDe, p.campanhaAte, agora))
    .sort((a, b) => (Number(b.campanhaDe) || 0) - (Number(a.campanhaDe) || 0))[0] ?? null;
}
export function primeiraPagina(v: unknown): string | null {
  const c = String(v ?? "").trim();
  return /^\/[a-z0-9][a-z0-9/_-]*$/i.test(c) && !c.startsWith("//") && !c.startsWith("/admin") && !c.startsWith("/central") ? c : null;
}

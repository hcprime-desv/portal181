// LAYOUTS DO SITE do Portal 181 (dono, 01/12/2026): escolhidos no /admin → Modelos e fontes (campo layoutHome), SEM build, e
// valem em TODAS as páginas públicas (menos /admin e /central). Moldura = components/public/Moldura.tsx; página inicial:
// Clássico = app/(public)/page.tsx, Institucional/Impacto/Compacto = components/home/LayoutsHome.tsx, Menu lateral/Tela
// dividida/Mosaico/Jornal = components/home/LayoutsTela.tsx (estilos em app/modelos.css). Prévia: ?layout=<id> (fica na aba).
// Imagens: public/modelos/layouts/<id>.jpg.

export const LAYOUTS_HOME = [
  { id: "classico", nome: "Clássico", imagem: "/modelos/layouts/classico.jpg", descricao: "Banner com os botões de denúncia, cartões de acesso, notícias e como funciona." },
  { id: "institucional", nome: "Institucional", imagem: "/modelos/layouts/institucional.jpg", descricao: "Cara de governo: faixa do órgão, serviços em grade, texto sobre o programa, notícias em lista e canais de atendimento." },
  { id: "impacto", nome: "Impacto", imagem: "/modelos/layouts/impacto.jpg", descricao: "Banner de tela cheia, números grandes e procurados, desaparecidos e recompensas em destaque." },
  { id: "lateral", nome: "Menu lateral", imagem: "/modelos/layouts/lateral.jpg", descricao: "Cara de aplicativo: menu fixo à esquerda e, ao lado, a chamada, os números e os quadros de procurados, notícias e desaparecidos." },
  { id: "dividida", nome: "Tela dividida", imagem: "/modelos/layouts/dividida.jpg", descricao: "Metade da tela fixa com a imagem e a chamada para denunciar; na outra metade, o menu, os atalhos, procurados e notícias." },
  { id: "mosaico", nome: "Mosaico", imagem: "/modelos/layouts/mosaico.jpg", descricao: "Sem banner: blocos de tamanhos diferentes (denúncia, 181, procurado, números, notícia, desaparecido, baralho)." },
  { id: "jornal", nome: "Jornal", imagem: "/modelos/layouts/jornal.jpg", descricao: "Capa de portal de notícias: data, nome do órgão como título de jornal, manchete, colunas e uma coluna lateral com denúncia e procurados." },
  { id: "guiada", nome: "Denúncia guiada", imagem: "/modelos/layouts/guiada.jpg", descricao: "A denúncia logo na primeira tela: busca “O que você quer denunciar?”, o assistente acenando, os tipos de crime por grupo, acompanhamento na página e acessibilidade em destaque." },
  { id: "compacto", nome: "Compacto", imagem: "/modelos/layouts/compacto.jpg", descricao: "Direto e pensado para o celular: botões grandes, atalhos em lista e as últimas notícias." },
] as const;

export type IdLayout = (typeof LAYOUTS_HOME)[number]["id"];
export const LAYOUT_PADRAO: IdLayout = "classico";
export const layoutDe = (v: unknown): IdLayout => (LAYOUTS_HOME.some((m) => m.id === v) ? (v as IdLayout) : LAYOUT_PADRAO);

/** O VISUAL PADRÃO deste site = o PRÓPRIO dele (visual "proprio", sem CSS extra), com o nome do SEGMENTO. Aparece em primeiro
 *  no /admin → Modelos e fontes; `ocultar` tira do catálogo deste site o que seria igual a ele. */
export const VISUAL_DO_SITE: { nome: string; descricao: string; imagem: string; cores: string[]; tema: "claro" | "escuro"; ocultar?: string[] } | null = {
  nome: "Padrão Disque Denúncia", descricao: "O visual próprio deste site — fica assim até você escolher outro.",
  imagem: "/modelos/padrao.jpg", cores: ["#075fd7", "#07a958", "#0b1f45"], tema: "escuro", ocultar: [],
};

// CÓPIA gerada por scripts/copiar-admin-site.py — NÃO edite aqui: altere em packages/layout/src/sites/admin e copie de novo.
// /admin dos SITES — tipos do kit (fonte única no monorepo: packages/layout/src/sites/admin; copiado para cada site por
// `python scripts/copiar-admin-site.py <site>`). O site descreve o PRÓPRIO /admin em lib/admin/site.tsx (SITE_ADMIN).
import type React from "react";
import type { ReactNode } from "react";

export type Opcao = { valor: string; rotulo: string };

export type Campo = {
  nome: string;
  rotulo: string;
  tipo:
    | "texto" | "textarea" | "markdown" | "numero" | "select" | "check" | "imagem" | "cor" | "email" | "senha" | "permissoes"
    | "lista"      // separada por vírgula → array
    | "linhas"     // uma por linha → array
    | "data"       // dd/mm/aaaa (texto)
    | "dataiso"    // AAAA-MM-DD (texto, calendário)
    | "datahora"   // milissegundos (número)
    | "fundo";     // FUNDO de topo/cabeçalho: padrão, imagem, cor sólida ou degradê (objeto Fundo, abaixo)
  obrigatorio?: boolean;
  dica?: string;
  placeholder?: string;
  largura?: 1 | 2 | 3; // colunas da grade (3 = linha inteira)
  opcoes?: Opcao[];
  /** Opções lidas de outra coleção (ao vivo) */
  fonte?: { colecao: string; rotulo: string; filtro?: (d: any) => boolean };
  padrao?: any;
};

// ── FUNDO de topo/cabeçalho (dono, 02/12/2026: "imagem, cor sólida ou degradê" — topo da página inicial, páginas fixas e
// dinâmicas). TS puro: as páginas públicas também usam (fundoCss) para montar o `background` sem saber de onde veio.
export type Fundo = {
  tipo?: "padrao" | "imagem" | "cor" | "degrade";
  imagem?: string;
  /** autor/licença da foto (aparece pequeno no canto) */
  credito?: string;
  cor?: string;
  /** 2ª cor do degradê */
  cor2?: string;
  /** direção do degradê em graus (90 = da esquerda para a direita, 180 = de cima para baixo, 135 = diagonal) */
  angulo?: number;
};
const HEX_FUNDO = /^#[0-9A-Fa-f]{6}$/;
/** O fundo como IMAGEM CSS (url(...) ou linear-gradient(...)) — vai em `background-image`/`var(--banner)`; `padrao` = o do site. */
export function fundoCss(f: Fundo | null | undefined, padraoUrl?: string | null): string | null {
  const t = f?.tipo ?? "padrao";
  if (t === "imagem" && f?.imagem) return `url('${f.imagem.replace(/'/g, "%27")}')`;
  if (t === "cor" && HEX_FUNDO.test(f?.cor || "")) return `linear-gradient(${f!.cor}, ${f!.cor})`;
  if (t === "degrade" && HEX_FUNDO.test(f?.cor || "") && HEX_FUNDO.test(f?.cor2 || "")) return `linear-gradient(${Number(f!.angulo ?? 135)}deg, ${f!.cor}, ${f!.cor2})`;
  return padraoUrl ? `url('${padraoUrl}')` : null;
}
/** Fundo LISO (cor ou degradê) escuro? — decide a cor das letras por cima (claro em fundo escuro). */
export function fundoEscuro(f: Fundo | null | undefined): boolean {
  const lum = (h?: string) => {
    if (!h || !HEX_FUNDO.test(h)) return 1;
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const l = f?.tipo === "degrade" ? (lum(f.cor) + lum(f.cor2)) / 2 : lum(f?.cor);
  return l < 0.4;
}
export const fundoLiso = (f: Fundo | null | undefined) => (f?.tipo === "cor" || f?.tipo === "degrade") && !!fundoCss(f);

export type Coluna = { campo: string; rotulo: string; tipo?: "check" | "imagem" | "selo" | "ref" | "lista" | "opcao" | "datahora" };

export type Cadastro = {
  /** rota: /admin/<id> */
  id: string;
  titulo: string;
  singular: string;
  colecao: string;
  permissao: string;
  descricao?: string;
  campos: Campo[];
  colunas: Coluna[];
  /** campo que identifica o registro (exclusão, auditoria) */
  rotulo: string;
  ordenar?: (a: any, b: any) => number;
  /** registro ÚNICO (ex.: configuração do site): abre direto o formulário do primeiro (ou cria) */
  unico?: boolean;
  /** só consulta e edição (sem "Novo"), ex.: interessados que chegam pelo site */
  semNovo?: boolean;
  /** ajuste final antes de gravar (ou mensagem de erro) */
  preparar?: (dados: Record<string, any>, original: Record<string, any> | null) => Promise<Record<string, any> | string>;
};

export type ItemMenu = { href: string; rotulo: string; permissao: string; icone: ReactNode };

export type SiteAdmin = {
  /** nome no título da aba e no login */
  nome: string;
  logo: string;
  logoBranco: string;
  /** chave da sessão no navegador (uma por site) */
  chaveSessao: string;
  /** `modulo` da trilha de auditoria */
  modulo: string;
  /** chave de permissão → rótulo (tela Grupos) */
  permissoes: Record<string, string>;
  /** perfil do usuário → permissões que ele tem sem grupo ("*" = tudo). administrador e nível 99 = tudo. */
  perfis: Record<string, string[] | "*">;
  menu: { grupo: string; itens: ItemMenu[] }[];
  cadastros: Cadastro[];
  /** tela de LOGIN (modelo das aplicações web): frase (*destaque*, "\n" quebra) e até 4 destaques (ícone = emoji) */
  login?: { frase?: string; destaques?: { icone: string; cor: string; titulo: string; texto: string }[] };
  /** logo e nome lidos AO VIVO da Configuração do site: `true` = configuracoes_site (logo, logo_rodape, nome_site — sites
   *  gerados) ou o documento e os campos do próprio site (ex.: Portal 181 = configuracoes/geral, logoUrl, logoBrancoUrl, nomeOrgao) */
  marcaAoVivo?: boolean | { colecao: string; id: string; logo: string; logoBranco: string; nome?: string };
  /** quadro extra no topo do Painel (ex.: "Carregar o conteúdo modelo" nos sites gerados pelo Builder360) */
  PainelExtra?: React.ComponentType;
  /** coleção ANTIGA de usuários do /admin (sites gerados antes do kit: "usuarios_admin", senha "pbkdf2$it$sal$hash"):
   *  quem entra por ela é copiado para `usuarios` (formato do núcleo) e passa a valer também no admsite360 */
  colecaoUsuariosLegado?: string;
};

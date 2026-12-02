import type { Fundo } from "@/lib/admin/tipos";
import type { PaginaFixa } from "@/lib/paginasFixas";
export interface Procurado {
  id: string;
  nome: string;
  apelido?: string;
  idade?: number;
  municipio?: string;
  motivo?: string;
  orgaoResponsavel?: string;
  recompensa?: string;
  fotoUrl?: string;
  ativo?: boolean;
}

export interface Desaparecido {
  id: string;
  nome: string;
  idade?: number;
  municipio?: string;
  dataDesaparecimento?: string;
  fotoUrl?: string;
  ativo?: boolean;
}

export interface Recompensa {
  id: string;
  titulo: string;
  descricao: string;
  valor: string;
  fotoUrl?: string;
  ativo?: boolean;
}

export interface Noticia {
  id: string;
  titulo: string;
  resumo?: string;
  data: string;
  imagemUrl?: string;
  ativo?: boolean;
}

// Resultados (prisões/apreensões decorrentes de denúncias) — /admin →
// Resultados. `id_natureza` aponta para dados/{tenant}/natureza.
export interface Resultado {
  id: string;
  titulo: string;
  descricao: string;
  data?: string;
  id_natureza?: string;
  municipio?: string;
  ativo?: boolean;
}

// CMS genérico de páginas institucionais (Sobre, Perguntas Frequentes
// etc.), cadastrado no /admin (dados/{tenant}/paginas). `conteudo` é
// Markdown (editor com pré-visualização no /admin) — renderizado
// de verdade no site via react-markdown (ver PaginaConteudo.tsx); HTML
// embutido no texto não é interpretado (sai como texto literal). `local`
// decide onde o link aparece no site: "Rodapé" (padrão) ou "Menu" (junto com
// Início/Denuncie/Procurados...) — páginas cadastradas antes desse campo
// existir vêm sem `local`, tratado como "Rodapé" (ver Header/Footer).
export interface Pagina {
  id: string;
  titulo: string;
  slug: string;
  conteudo: string;
  status: "Publicado" | "Rascunho";
  local?: "Rodapé" | "Menu";
  imagemUrl?: string;
  linkUrl?: string;
  linkTexto?: string;
  // Só relevante quando local === "Menu" — páginas com o mesmo texto aqui
  // viram um único dropdown no cabeçalho (ver Header.tsx), em vez de links
  // soltos. Vazio/ausente = link direto no menu, comportamento de sempre.
  submenu?: string;
  /** Cabeçalho da página (02/12/2026): texto pequeno acima do título, resumo abaixo e o FUNDO (padrão das páginas, imagem, cor, degradê) */
  chamada?: string;
  resumo?: string;
  fundo?: Fundo;
  /** CAMPANHA (02/12/2026, ex.: Carnaval): no período, esta página ABRE o site no lugar da página de abertura (ms; vazio = sem limite) */
  campanha?: boolean;
  campanhaDe?: number | null;
  campanhaAte?: number | null;
}

// Popup/banner do site, cadastrado no /admin (dados/{tenant}/avisos).
// `urgente` decide o formato: true → modal de entrada (bloqueia a tela até
// fechar, reservado pra alertas críticos); false/ausente → banner
// flutuante, não bloqueia nada (ver components/public/AvisosClient.tsx).
// `mensagem` é Markdown, mesma engine de Pagina.conteudo.
export interface Aviso {
  id: string;
  titulo: string;
  mensagem: string;
  imagemUrl?: string;
  linkUrl?: string;
  linkTexto?: string;
  urgente?: boolean;
  ativo?: boolean;
  ordem?: number;
}

export type TemaSite = "claro" | "escuro" | "automatico";

// Doc único (dados/{tenant}/configuracoes/geral), editado em /admin →
// Configuração do site — nome do órgão, cores, contato
// e imagem de fundo da home, pra nunca ficar hardcoded assumindo
// "Bahia"/"SSP-BA" ou uma foto fixa no código deste site (ver CLAUDE.md).
// Cores (só hex válido; senão vale o padrão do globals.css): `corPrimaria`
// = fundo escuro (rodapé, menu do /admin) → --navy; `corSecundaria` =
// principal (botões, links) → --blue; `corDestaque` → --green. `tema` e
// `temaBotao` = tema claro/escuro, igual ao site padrão (p2pcorp).
// Visibilidade de cada seção do menu (Header.tsx) — undefined (nunca
// configurado) é tratado como "mostrar" em todo lugar que lê isso, pra
// não sumir menu nenhum de um site já no ar antes dessa config existir.
// `menuBaralhos`/`menuPaginas` são chaves-mestre: ligam/desligam a SEÇÃO
// inteira; quais baralhos (Baralho do Crime, Baralho Lilás...) ou páginas
// aparecem dentro dela continua vindo do campo "Ativo"/"Local" de cada
// item (Baralho.ativo, Pagina.local), não duplicado aqui.
export interface Configuracao {
  nomeOrgao?: string;
  corPrimaria?: string;
  corSecundaria?: string;
  telefone?: string;
  email?: string;
  logoUrl?: string;
  /** logo para fundo ESCURO (tema escuro e rodapé); sem ele, o logo normal vira branco por filtro */
  logoBrancoUrl?: string;
  textoRodape?: string;
  imagemFundoUrl?: string;
  /** Autor/licença da foto de fundo (fotos de licença livre exigem o crédito). */
  imagemFundoCredito?: string;
  /** FUNDO do topo da página inicial (imagem, cor sólida ou degradê — 02/12/2026); sem ele vale imagemFundoUrl/banner padrão */
  fundoTopo?: Fundo;
  /** Cabeçalho de cada PÁGINA FIXA (procurados, notícias...): textos nas 3 línguas e fundo — lib/paginasFixas.ts */
  paginasFixas?: Record<string, PaginaFixa>;
  /** ORDEM do menu do site (ids de lib/menuOrdem.ts) — /admin → Configuração → Menu do site */
  ordemMenu?: string[];
  /** PRIMEIRA PÁGINA do site ("/procurados", "/paginas/<slug>"...; vazio = a página inicial do layout) — lib/menuOrdem.ts */
  paginaInicial?: string;
  corDestaque?: string;
  endereco?: string;
  tema?: TemaSite;
  /** Modelo visual do site (lib/modelos.ts) — troca sem build. */
  layoutHome?: string;   // /admin → Modelos e fontes (lib/layoutsHome.ts)
  visualSite?: string;   // lib/modelosSite.ts (modelos do Builder360)
  fonteSite?: string;    // "" = as do visual
  temaBotao?: boolean;
  // ── acessibilidade, segurança de quem denuncia e o ASSISTENTE (dono, 02/12/2026 — proposta de modernização: lib/acolhimento.ts)
  acessibilidade?: boolean;     // barra A+/A−/alto contraste/Libras (padrão: ligada)
  vlibras?: boolean;            // botão Libras (VLibras do gov.br, carregado só no clique)
  avisoEmergencia?: string;     // faixa fixa "Emergência agora? Ligue 190..." ("" = sem faixa)
  sairRapidoUrl?: string;       // página neutra do "Sair rápido"
  canaisApoio?: string;         // "180 | Central de Atendimento à Mulher" — um por linha (confirmação dos temas sensíveis)
  termosSensiveis?: string;     // palavras da natureza/classe que marcam tema sensível — uma por linha
  assistenteNome?: string;      // nome do assistente do chat (o "mascote")
  assistenteAcenando?: string;  // imagens do mascote: saudação
  assistentePensando?: string;  //   sugerindo o tipo de crime
  assistenteComemorando?: string; // denúncia enviada
  assistenteAcolhedor?: string; //   temas sensíveis
  /** cor das letras no modo escuro (hex); padrão azul-claro #bcd8ff */
  corTextoEscuro?: string;
  menuInicio?: boolean;
  menuDenuncie?: boolean;
  menuProcurados?: boolean;
  menuDesaparecidos?: boolean;
  menuBaralhos?: boolean;
  menuPaginas?: boolean;
  menuRecompensas?: boolean;
  menuNoticias?: boolean;
  menuSobre?: boolean;
}

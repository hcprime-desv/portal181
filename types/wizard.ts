import type { EnvolvidoDenuncia, VeiculoDenuncia, AnexoDenuncia } from "./denuncia";

// Fallback/seed — usado só se dados/{tenant}/natureza ainda não tiver sido
// populada (ver lib/data.ts#listarNaturezas), ou se o Firestore falhar. A
// fonte de verdade em produção é a tabela de natureza da denúncia, a MESMA
// usada pela apuração operacional no DD360, não uma lista própria do site.
export const NATUREZAS = [
  "Tráfico de drogas",
  "Homicídio",
  "Roubo e furto",
  "Violência contra a mulher",
  "Crime ambiental",
  "Corrupção",
  "Maus-tratos a animais",
  "Exploração infantil",
  "Facções criminosas",
  "Armas",
  "Outros crimes",
] as const;

export interface WizardState {
  natureza: string;
  relato: string;
  municipio: string;
  bairro: string;
  endereco: string;
  envolvidos: EnvolvidoDenuncia[];
  veiculos: VeiculoDenuncia[];
  // Já sobe pro Storage no momento da seleção (ver DenunciaWizard.tsx) —
  // aqui guarda o resultado (nome/tipo/tamanho/url), não só o nome.
  anexos: AnexoDenuncia[];
  enviandoAnexo: boolean;
  /** classe (grupo) da natureza escolhida — tema sensível e o título do formulário */
  classe: string;
  /** perguntas próprias da natureza (fields do DD360) → gravadas em `dados` */
  campos: Record<string, string>;
  /** quando aconteceu (agora, hoje, últimos dias, mais tempo) */
  quando: string;
}

export const WIZARD_INICIAL: WizardState = {
  natureza: "",
  relato: "",
  municipio: "",
  bairro: "",
  endereco: "",
  envolvidos: [],
  veiculos: [],
  anexos: [],
  enviandoAnexo: false,
  classe: "",
  campos: {},
  quando: "",
};

/** As 4 ETAPAS do formulário (dono, 02/12/2026 — proposta de modernização: formulário curto, pensado para o celular). */
export const ETAPAS = ["O que você quer denunciar", "Onde e quando", "O que aconteceu", "Provas e envio"] as const;
/** rótulo de cada etapa no idioma do site (lib/i18n.ts) */
export const ETAPAS_TXT = ["f.etapa1", "f.etapa2", "f.etapa3", "f.etapa4"] as const;
/** "quando" é GRAVADO em português (a Central lê); a tela mostra no idioma (QUANDO_TXT) */
export const OPCOES_QUANDO = ["Está acontecendo agora", "Hoje", "Nos últimos dias", "Há mais tempo"] as const;
export const QUANDO_TXT = { "Está acontecendo agora": "f.q.agora", "Hoje": "f.q.hoje", "Nos últimos dias": "f.q.dias", "Há mais tempo": "f.q.tempo" } as const;

export const PASSOS = ["Tipo", "Relato", "Local", "Envolvidos", "Veículos", "Anexos", "Revisão"] as const;

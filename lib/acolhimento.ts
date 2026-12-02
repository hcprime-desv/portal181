// ACOLHIMENTO DE QUEM DENUNCIA (dono, 02/12/2026 — proposta de modernização do site do Disque Denúncia,
// documentacao/modelos-site/Sugestao_Layout_Website_Disque_Denuncia_181.pdf). Regras e padrões usados em TODOS os layouts:
//   • aviso fixo de emergência, "Sair rápido" (página neutra, sem voltar), barra de acessibilidade;
//   • TEMA SENSÍVEL (violência contra a mulher, criança, sexual, homicídio…): confirmação SEM comemoração, com os canais de apoio;
//   • o ASSISTENTE do chat (o "mascote"): nome e imagens configuráveis por órgão (white-label — nada de marca de um estado aqui);
//   • fotos anexadas SEM metadados (localização/EXIF): a imagem é redesenhada no navegador antes de subir.
// Tudo vem da Configuração do site (/admin → Configuração → "Acessibilidade, segurança e assistente").
import type { Configuracao } from "@/types/conteudo";

export const AVISO_EMERGENCIA_PADRAO = "Emergência agora? Ligue 190 (Polícia) ou 193 (Bombeiros)";
export const SAIR_RAPIDO_PADRAO = "https://www.google.com.br/search?q=previs%C3%A3o+do+tempo";
export const CANAIS_APOIO_PADRAO = "180 | Central de Atendimento à Mulher\n100 | Crianças, idosos e direitos humanos\n190 | Emergência policial";
export const TERMOS_SENSIVEIS_PADRAO = ["mulher", "feminicídio", "criança", "adolescente", "infantil", "menor", "sexual", "estupro", "pudor", "obsceno", "abuso", "homicídio", "maus-tratos a crianças"];
export const ASSISTENTE_PADRAO = {
  nome: "Assistente 181",
  acenando: "/images/assistente/acenando.jpg",
  pensando: "/images/assistente/pensando.jpg",
  comemorando: "/images/assistente/comemorando.jpg",
  acolhedor: "/images/assistente/acolhedor.jpg",
};

const linhas = (t: unknown) => String(t ?? "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export const avisoEmergencia = (c: Configuracao) => (c.avisoEmergencia === undefined || c.avisoEmergencia === null ? AVISO_EMERGENCIA_PADRAO : String(c.avisoEmergencia).trim());
export const sairRapidoUrl = (c: Configuracao) => (/^https?:\/\//.test(String(c.sairRapidoUrl || "")) ? String(c.sairRapidoUrl) : SAIR_RAPIDO_PADRAO);

/** Canais de apoio: [{ numero, texto }] (linhas "180 | Central de Atendimento à Mulher"). */
export function canaisApoio(c: Configuracao): { numero: string; texto: string }[] {
  return linhas(c.canaisApoio || CANAIS_APOIO_PADRAO).map((l) => {
    const [numero, ...resto] = l.split("|");
    return { numero: numero.trim(), texto: resto.join("|").trim() };
  }).filter((x) => x.numero);
}

/** Natureza/classe de TEMA SENSÍVEL → confirmação acolhedora (sem comemoração) e canais de apoio. */
export function ehTemaSensivel(natureza: string, classe: string | undefined, c: Configuracao): boolean {
  const termos = (linhas(c.termosSensiveis).length ? linhas(c.termosSensiveis) : TERMOS_SENSIVEIS_PADRAO).map(semAcento);
  const alvo = semAcento(`${natureza} ${classe ?? ""}`);
  return termos.some((t) => t && alvo.includes(t));
}

export function assistente(c: Configuracao) {
  return {
    nome: String(c.assistenteNome || "").trim() || ASSISTENTE_PADRAO.nome,
    acenando: c.assistenteAcenando || ASSISTENTE_PADRAO.acenando,
    pensando: c.assistentePensando || c.assistenteAcenando || ASSISTENTE_PADRAO.pensando,
    comemorando: c.assistenteComemorando || c.assistenteAcenando || ASSISTENTE_PADRAO.comemorando,
    acolhedor: c.assistenteAcolhedor || c.assistenteAcenando || ASSISTENTE_PADRAO.acolhedor,
  };
}

/** Formulário já com o tipo escolhido (busca e grupos da página inicial). */
export const linkNatureza = (nome: string) => `/denuncie?natureza=${encodeURIComponent(nome)}`;

/** Evento do navegador que abre o chat com o assistente (botões "Converse com o assistente"). */
export const EVENTO_ABRIR_ASSISTENTE = "abrir-assistente";
export const abrirAssistente = () => { try { window.dispatchEvent(new Event(EVENTO_ABRIR_ASSISTENTE)); } catch { /* servidor */ } };

/** Rascunho da denúncia guardado na aba (Voltar/recarregar sem perder o que foi escrito); o "Sair rápido" apaga. */
export const CHAVE_RASCUNHO = "denuncia-rascunho";

/** "Sair rápido": apaga o rascunho e troca a página pela neutra, sem deixar voltar. */
export function sairRapido(url: string) {
  try { sessionStorage.removeItem(CHAVE_RASCUNHO); sessionStorage.clear(); } catch { /* sem sessionStorage */ }
  try { window.location.replace(url); } catch { window.location.href = url; }
}

/**
 * Foto SEM metadados: redesenha a imagem num canvas (o JPEG/PNG novo não leva EXIF — localização, aparelho, data). Outros
 * arquivos (vídeo, áudio, PDF) seguem como estão. Imagens muito grandes são reduzidas a 2560 px no lado maior.
 */
export async function semMetadados(arquivo: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(arquivo.type) || typeof document === "undefined") return arquivo;
  try {
    const bitmap = await createImageBitmap(arquivo);
    const escala = Math.min(1, 2560 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * escala);
    canvas.height = Math.round(bitmap.height * escala);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const tipo = /png/i.test(arquivo.type) ? "image/png" : "image/jpeg";
    const blob: Blob | null = await new Promise((ok) => canvas.toBlob(ok, tipo, 0.9));
    if (!blob) return arquivo;
    const nome = arquivo.name.replace(/\.(heic|heif|webp)$/i, ".jpg");
    return new File([blob], nome, { type: tipo });
  } catch {
    return arquivo;
  }
}

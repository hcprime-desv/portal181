// Registro de denúncia — client-side. TODA denúncia grava no BANCO DO DD360 (dono, 26/11/2026 — lib/firebase/gen.ts →
// BASE_DENUNCIA; no banco do site fica só o conteúdo do portal), no MESMO formato da Central DD (apps/dd360 →
// chat/Denuncia.tsx#handleSalvar): `dados`/`dinamicos` com a natureza, `local` com o endereço, `relato`, `envolvidos`, status
// operacional ("aguardando revisão"). O protocolo é o id do documento (lib/protocolo.ts).
// ATENDIMENTO NA CENTRAL (dono, 26/11/2026 — "o formulário faz o mesmo que o chat do site"): `atendimento_pendente: true` → o
// back-end do DD360 (formularioSite.ts) abre o atendimento na FILA da Central com o mesmo número, o relato e os anexos na conversa
// (o site não grava em `chats`/`messages`, que são da equipe). O atendente abre, "Gerar denúncia" vem preenchido e ele envia.
//
// ANONIMATO: nada de quem denunciou. Vai só `chave_origem` = o id aleatório deste navegador (o mesmo do chat do site); o
// back-end do DD360 (antitrote.ts) troca pelo código cifrado (`id_denunciante`, para a análise de trote) e APAGA a chave.
import { noDD } from "./firebase/gen";
import { ensureAnonAuth } from "./firebase/auth";
import { registrarEvento } from "./audiencia";
import { gerarProtocolo } from "./protocolo";
import { obterVisitanteId } from "./visitante";
import type { DenunciaInput } from "@/types/denuncia";

// Firestore rejeita `undefined` em qualquer campo — os opcionais do formulário viram `undefined` quando não preenchidos.
function semIndefinidos<T>(v: T): T {
  if (Array.isArray(v)) return v.map(semIndefinidos) as any;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, semIndefinidos(x)])) as T;
  return v;
}

export async function registrarDenuncia(input: DenunciaInput): Promise<{ protocolo: string }> {
  // Sessão anônima do Firebase Auth antes de gravar — não identifica o denunciante (é só um uid de sessão).
  await ensureAnonAuth();

  const protocolo = gerarProtocolo();
  const agora = Date.now();
  const campos = Object.fromEntries(Object.entries(input.campos ?? {}).filter(([, v]) => String(v ?? "").trim()).map(([k, v]) => [k, String(v).trim()]));
  const natureza = {
    natureza: input.natureza, ...campos, ...(input.quando ? { quando: input.quando } : {}),
    ...(input.procuradoId ? { procuradoId: input.procuradoId } : {}), ...(input.desaparecidoId ? { desaparecidoId: input.desaparecidoId } : {}),
  };
  const local = {
    municipio: input.municipio ?? "", bairro: input.bairro ?? "", logradouro: input.endereco ?? "",
    ...(Number.isFinite(input.latitude) && Number.isFinite(input.longitude) ? { latitude: input.latitude, longitude: input.longitude } : {}),
  };
  const anexos = input.anexos ?? [];

  const registro = {
    // operacional — o mesmo da Central DD (chat/Denuncia.tsx)
    status: "novo",
    status_denuncia: "aguardando revisão",
    origem: "site",
    canal_origem: "site",
    fonte: "portal181",
    created_at: agora,
    status_at: agora,
    viewed_at: null,
    update_at: null,
    time: agora,
    relato: input.relato,
    dados: natureza,
    dinamicos: natureza,
    tags: [],
    local,
    envolvidos: input.envolvidos ?? [],
    veiculos: input.veiculos ?? [],
    anexos, // a Central grava em `anexos` ao gerar a denúncia (a partir da conversa)
    atendimento_pendente: true,
    chave_origem: obterVisitanteId(),
    // acompanhamento público (/acompanhar)
    criadaEm: agora,
    atualizadaEm: agora,
    historico: [{ status: "recebida", data: agora }],
  };

  await noDD.criarComId("denuncias", protocolo, semIndefinidos(registro));

  // Só a contagem — nenhum vínculo com o protocolo/relato desta denúncia (ver lib/audiencia.ts).
  registrarEvento("denunciaConcluida");
  return { protocolo };
}

// DADOS E REGRAS DA CENTRAL DE DENÚNCIAS do site (dono, 30/11/2026) — tudo no banco do DD360 (BASE_DENUNCIA), gravado IGUAL à
// Central DD do painel (apps/dd360/src/components/disquedenuncia/central + chat/Denuncia.tsx), para o DD360 enxergar tudo quando
// for contratado. Um "caso" = o ATENDIMENTO (`chats`, conversa ao vivo do WhatsApp/chat do site/formulário) e a DENÚNCIA
// (`denuncias`, MESMO id = protocolo). Abrir um atendimento da fila ASSUME (como no painel — sem botão "Assumir").
import { addDoc, collection, doc, getDoc, getDocs, limit, onSnapshot, query, setDoc, updateDoc, where, type Unsubscribe } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "@/lib/firebase/client";
import { BASE_DENUNCIA } from "@/lib/firebase/gen";
import type { SessaoCentral } from "./sessao";

const col = (c: string) => collection(db, `${BASE_DENUNCIA}/${c}`);
const ref_ = (c: string, id: string) => doc(db, `${BASE_DENUNCIA}/${c}/${id}`);
const lista = (s: any) => s.docs.map((d: any) => ({ id: d.id, ...d.data() }));
const sem = (o: Record<string, any>) => JSON.parse(JSON.stringify(o)); // tira undefined

// ── leitura ao vivo ──
export const STATUS_ATIVOS = ["novo", "pendente", "devolvido", "em atendimento", "nova mensagem", "respondida"];
export function ouvirAtendimentos(cb: (l: any[]) => void): Unsubscribe {
  return onSnapshot(query(col("chats"), where("status", "in", STATUS_ATIVOS)), (s) => cb(lista(s)), () => cb([]));
}
export function ouvirDenuncias(desdeDias: number, cb: (l: any[]) => void): Unsubscribe {
  return onSnapshot(query(col("denuncias"), where("created_at", ">=", Date.now() - desdeDias * 864e5)), (s) => cb(lista(s)), () => cb([]));
}
export function ouvirMensagens(idChat: string, cb: (l: any[]) => void): Unsubscribe {
  return onSnapshot(query(col("messages"), where("idChat", "==", idChat)), (s) => cb(lista(s).sort((a: any, b: any) => Number(a.created_at) - Number(b.created_at))), () => cb([]));
}
export function ouvirDoDenunciante(idDen: string, cb: (l: any[]) => void): Unsubscribe {
  return onSnapshot(query(col("denuncias"), where("id_denunciante", "==", idDen)), (s) => cb(lista(s)), () => cb([]));
}
export const lerChat = async (id: string) => { const s = await getDoc(ref_("chats", id)); return s.exists() ? { id: s.id, ...s.data() } as any : null; };
export async function naturezas(): Promise<any[]> {
  const l = lista(await getDocs(col("natureza"))).filter((n: any) => String(n.status ?? "Ativo") === "Ativo");
  const vistos = new Set<string>();
  return l.filter((n: any) => (vistos.has(n.nome) ? false : (vistos.add(n.nome), true))).sort((a: any, b: any) => String(a.nome).localeCompare(String(b.nome), "pt-BR"));
}
/** Órgãos do cadastro do DD360 (`lotacao`) com e-mail — os destinos do envio (o mesmo e-mail uma vez só) */
export async function orgaosComEmail(): Promise<any[]> {
  const ok = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
  const vistos = new Set<string>();
  return lista(await getDocs(col("lotacao")))
    .filter((o: any) => String(o.status ?? "Ativo") === "Ativo" && ok(String(o.email ?? "")))
    .filter((o: any) => { const e = String(o.email).trim().toLowerCase(); return vistos.has(e) ? false : (vistos.add(e), true); })
    .sort((a: any, b: any) => String(a.nome).localeCompare(String(b.nome), "pt-BR"));
}
export const envios = (idDenuncia: string, cb: (l: any[]) => void) =>
  onSnapshot(query(col("envios_denuncia"), where("id_denuncia", "==", idDenuncia)), (s) => cb(lista(s).sort((a: any, b: any) => Number(b.created_at) - Number(a.created_at))), () => cb([]));

// ── situação do caso ──
export type Etapa = "nova" | "em_analise" | "encaminhada" | "concluida" | "arquivada";
export const ETAPAS: Etapa[] = ["nova", "em_analise", "encaminhada", "concluida"];
export const ROTULO_ETAPA: Record<Etapa, string> = { nova: "Nova", em_analise: "Em análise", encaminhada: "Encaminhada", concluida: "Concluída", arquivada: "Arquivada" };
export const ROTULO_FILTRO: Record<Etapa, string> = { nova: "Novas", em_analise: "Em análise", encaminhada: "Encaminhadas", concluida: "Concluídas", arquivada: "Arquivadas" };
export const COR_ETAPA: Record<Etapa, string> = { nova: "#EA534A", em_analise: "#D97706", encaminhada: "#2563EB", concluida: "#06B197", arquivada: "#94A3B8" };
export type Caso = { id: string; chat: any | null; denuncia: any | null };
const t = (v: any) => String(v ?? "").toLowerCase();
export function etapaDoCaso(c: Caso): Etapa {
  const d = c.denuncia, ch = c.chat;
  if (d && (t(d.status) === "arquivado" || t(d.status_denuncia) === "arquivado")) return "arquivada";
  if (d && (t(d.status) === "finalizado" || t(d.status_denuncia) === "finalizado")) return "concluida";
  if (d && ((d.envios_email ?? []).length || t(d.status_denuncia) === "difundida")) return "encaminhada";
  if (ch && ["novo", "pendente", "devolvido"].includes(t(ch.status)) && !ch.id_agente) return "nova";
  if (!ch && d && !d.assumido_por && t(d.status_denuncia).includes("revis")) return "nova";
  return "em_analise";
}
export const recebidoEm = (c: Caso) => Number(c.chat?.created_at ?? c.denuncia?.created_at ?? 0);
export const canalDo = (c: Caso) => {
  const o = t(c.chat?.fonte === "formulario_site" ? "formulario" : c.chat?.origem ?? c.denuncia?.canal_origem ?? c.denuncia?.origem);
  return o === "formulario" ? "Formulário do site" : o === "whatsapp" ? (String(c.chat?.id_canal ?? "").startsWith("00") ? "Chat do site" : "WhatsApp") : o === "site" ? "Site" : o === "email" ? "E-mail" : o === "voice" || o === "telefone" ? "Telefone" : o ? o : "Central";
};
export const naturezaDo = (c: Caso) => String(c.denuncia?.dados?.natureza ?? c.denuncia?.dinamicos?.natureza ?? "") || (c.chat ? "Atendimento" : "Denúncia");
export const lugarDo = (c: Caso) => { const l = c.denuncia?.local ?? {}; return [l.bairro, [l.municipio, l.uf].filter(Boolean).join("/")].filter(Boolean).join(", "); };
export function juntarCasos(chats: any[], denuncias: any[]): Caso[] {
  const m = new Map<string, Caso>();
  for (const ch of chats) m.set(String(ch.id), { id: String(ch.id), chat: ch, denuncia: null });
  for (const d of denuncias) { const k = String(d.id); const c = m.get(k); if (c) c.denuncia = d; else m.set(k, { id: k, chat: null, denuncia: d }); }
  return [...m.values()];
}

// ── ações (gravam como o painel) ──
export async function abrirAssumindo(c: Caso, s: SessaoCentral) {
  if (!c.chat) return;
  const st = t(c.chat.status);
  if (["novo", "pendente", "devolvido"].includes(st) || !c.chat.id_agente) {
    await updateDoc(ref_("chats", c.id), sem({
      viewed_at: Date.now(), unseen_count: 0, status: "em atendimento", id_agente: s.id, nome_agente: s.nome, novo: "1", tramitado: "0",
      assumido_em: Number(c.chat.assumido_em) || Date.now(), user: { id: s.id, nome: s.nome, email: s.email },
    }));
  } else if (Number(c.chat.unseen_count)) await updateDoc(ref_("chats", c.id), { unseen_count: 0, viewed_at: Date.now() });
}

let paramCache: any = null;
async function parametros() {
  if (paramCache) return paramCache;
  paramCache = (lista(await getDocs(query(col("parametros"), limit(1)))) as any[])[0] ?? {};
  return paramCache;
}
/** Mensagem da central ao denunciante: grava em `messages` e, no WhatsApp/chat do site, pede o envio ao back-end (srvComando). */
export async function enviarMensagem(chat: any, s: SessaoCentral, m: { body?: string; attachment?: any }) {
  const agora = Date.now();
  const msg = sem({ idChat: String(chat.id), body: m.body ?? "", attachment: m.attachment ?? null, from_user: { id: s.id, nome: s.nome, email: s.email }, userFrom: false, viewed_at: null, created_at: agora, userId: s.id, userCreate: s.nome, prioridade: "" });
  await addDoc(col("messages"), msg);
  await updateDoc(ref_("chats", String(chat.id)), sem({ last_message: msg, value: msg.body || "📎 anexo", time: agora, status: "respondida", updated_at: agora, primeira_resposta_em: chat.primeira_resposta_em ?? agora }));
  if (t(chat.origem) === "whatsapp") {
    const p = await parametros();
    if (!p?.instancia) throw new Error("O WhatsApp do Disque Denúncia não está configurado (Parâmetros).");
    await setDoc(ref_("srvComando", `central_${agora.toString(36)}_${Math.random().toString(36).slice(2, 6)}`), sem({
      instanceId: p.instancia, comando: "sendMsg", contato: chat.id_canal, origem: chat.origem, data: m.body || m.attachment?.src || "", caption: m.body || "",
      midia: m.attachment?.src || null, type_midia: m.attachment?.content_type ? String(m.attachment.content_type).split("/")[1] : null, template: null, parametros: null,
    }));
  }
}
export async function subirArquivo(arquivo: Blob, nome: string): Promise<string> {
  const r = ref(storage, `uploads/${Date.now()}${Math.random().toString(36).slice(2, 6)}-${nome}`);
  await uploadBytes(r, arquivo, { contentType: (arquivo as any).type || undefined });
  return getDownloadURL(r);
}

/** REGISTRAR a denúncia do atendimento — mesmo formato do painel (chat/Denuncia.tsx): id = protocolo do atendimento, anexos da
 *  conversa em `anexos`, o cidadão recebe o protocolo e o atendimento é encerrado. */
export async function registrarDenuncia(c: Caso, s: SessaoCentral, f: { natureza: string; campos: Record<string, string>; relato: string; local: Record<string, string>; envolvidos: string; anexos: any[] }) {
  const agora = Date.now(), id = c.id, existia = !!c.denuncia;
  const dados = { natureza: f.natureza, ...f.campos };
  await setDoc(ref_("denuncias", id), sem({
    ...(c.denuncia ?? {}), id: undefined,
    status: existia ? c.denuncia.status ?? "novo" : "novo", status_denuncia: "aguardando análise",
    origem: c.chat?.origem ?? c.denuncia?.origem ?? "central", id_denunciante: c.denuncia?.id_denunciante ?? c.chat?.id_anonimo ?? c.chat?.user_requester?.id_anonimo ?? null,
    created_at: Number(c.denuncia?.created_at) || agora, status_at: agora, update_at: agora, time: agora,
    relato: f.relato, dados, dinamicos: dados, tags: [], local: f.local, envolvidos: f.envolvidos ? [{ descricao: f.envolvidos }] : (c.denuncia?.envolvidos ?? []),
    assumido_por: s.nome, id_usuarios_assumido: s.id, registrada_por: s.nome, registrada_em: agora, fonte_registro: "central_portal181",
  }), { merge: false });
  for (const [i, a] of f.anexos.entries()) await setDoc(ref_("anexos", `${id}_${i + 1}`), sem({ idDenuncia: id, created_at: agora, nome: a.nome, tipo: a.tipo, url: a.url, tamanho: a.tamanho ?? "" }));
  if (c.chat) {
    if (!existia || c.chat.fonte === "formulario_site") {
      const canal = t(c.chat.origem);
      if (canal === "whatsapp") await enviarMensagem(c.chat, s, { body: `✅ Sua denúncia foi registrada — protocolo *${id}*.\nGuarde este código para acompanhar ou acrescentar informações. O Disque Denúncia não registra quem denuncia: sua identidade fica em sigilo. 🔒` }).catch(() => {});
    }
    await updateDoc(ref_("chats", id), { status: "finalizado", finalizado_em: agora, viewed_at: agora, unseen_count: 0 });
  }
}

/** Pedido de envio por e-mail (PDF montado pelo back-end do DD360 — envioEmail.ts) */
export async function pedirEnvioEmail(idDenuncia: string, s: SessaoCentral, destinos: any[], extras: string[]) {
  const emails = [...new Set([...destinos.map((d) => String(d.email).trim().toLowerCase()), ...extras.map((e) => e.trim().toLowerCase())])];
  const agora = Date.now();
  await setDoc(ref_("envios_denuncia", `${idDenuncia.replace(/[^\w.-]/g, "")}_${agora.toString(36)}`), sem({
    id_denuncia: idDenuncia, emails, destinos: destinos.map((d) => ({ id: d.id, nome: d.nome ?? "", email: d.email })), status: "pendente", pedido_por: { id: s.id, nome: s.nome }, created_at: agora,
  }));
  return emails;
}

export async function concluirCaso(c: Caso, nota: string) {
  const agora = Date.now();
  if (c.denuncia) await updateDoc(ref_("denuncias", c.id), { status: "finalizado", status_denuncia: "finalizado", status_at: agora, observacoes_central: nota || "", finalizado_em: agora });
  if (c.chat && t(c.chat.status) !== "finalizado") await updateDoc(ref_("chats", c.id), { status: "finalizado", finalizado_em: agora });
}
export async function arquivarCaso(c: Caso, s: SessaoCentral, motivo: string) {
  const agora = Date.now();
  if (c.denuncia) await updateDoc(ref_("denuncias", c.id), { status: "arquivado", status_denuncia: "arquivado", status_at: agora, motivo_arquivamento: motivo, arquivado_por: s.nome });
  else await setDoc(ref_("denuncias", c.id), sem({ status: "arquivado", status_denuncia: "arquivado", created_at: Number(c.chat?.created_at) || agora, status_at: agora, origem: c.chat?.origem ?? "central", relato: "", dados: { natureza: "Arquivada sem registro" }, motivo_arquivamento: motivo, arquivado_por: s.nome, id_denunciante: c.chat?.id_anonimo ?? null }));
  if (c.chat && t(c.chat.status) !== "finalizado") await updateDoc(ref_("chats", c.id), { status: "finalizado", finalizado_em: agora });
}

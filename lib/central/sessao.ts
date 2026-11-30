// SESSÃO DA CENTRAL DE DENÚNCIAS do site (portal181.com.br/central — dono, 30/11/2026). Quem entra são os USUÁRIOS DO DD360
// (o banco das denúncias — BASE_DENUNCIA): Firebase Auth primeiro (as coleções da equipe só abrem logado), depois o cadastro em
// `usuarios` do DD360 — ativo, dentro da validade e com a permissão da Central DD (`menu.disquedenuncia.central`) ou nível 99.
import { getAuth, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db, firebaseApp } from "@/lib/firebase/client";
import { BASE_DENUNCIA } from "@/lib/firebase/gen";

export const PERMISSAO_CENTRAL = "menu.disquedenuncia.central";
const CHAVE = "central-portal181";
const HORAS = 12;

export type SessaoCentral = { id: string; nome: string; email: string; nivel: string; id_lotacao: string | null; expira: number };

export function lerSessaoCentral(): SessaoCentral | null {
  try { const s = JSON.parse(localStorage.getItem(CHAVE) || "null"); return s && s.expira > Date.now() ? s : null; } catch { return null; }
}
const gravar = (s: SessaoCentral | null) => { try { s ? localStorage.setItem(CHAVE, JSON.stringify(s)) : localStorage.removeItem(CHAVE); } catch { /* sem storage */ } };

async function podeUsar(u: any): Promise<boolean> {
  if (String(u?.nivel ?? "") === "99") return true;
  if (!u?.id_grupo) return false;
  const g: any = (await getDoc(doc(db, `${BASE_DENUNCIA}/grupo/${u.id_grupo}`))).data();
  const p = g?.permissions;
  return Array.isArray(p) ? p.includes(PERMISSAO_CENTRAL) : !!(p && typeof p === "object" && p[PERMISSAO_CENTRAL]);
}

export async function entrarCentral(email: string, senha: string): Promise<{ ok: true; sessao: SessaoCentral } | { ok: false; erro: string }> {
  const e = email.trim().toLowerCase();
  if (!e || !senha) return { ok: false, erro: "Informe o e-mail e a senha." };
  try { await signInWithEmailAndPassword(getAuth(firebaseApp), e, senha); }
  catch (x: any) {
    const c = String(x?.code ?? "");
    return { ok: false, erro: c.includes("too-many") ? "Muitas tentativas. Aguarde alguns minutos." : c.includes("network") ? "Sem conexão. Tente de novo." : "E-mail ou senha incorretos." };
  }
  try {
    const u: any = (await getDocs(query(collection(db, `${BASE_DENUNCIA}/usuarios`), where("email", "==", e)))).docs.map((d) => ({ id: d.id, ...d.data() }))[0];
    if (!u) throw new Error("Usuário não cadastrado na central do Disque Denúncia.");
    if (String(u.status ?? "ativo").toLowerCase() !== "ativo") throw new Error("Usuário inativo. Fale com o administrador.");
    if (Number(u.expira_em) && Number(u.expira_em) < Date.now()) throw new Error("O acesso deste usuário expirou.");
    if (!(await podeUsar(u))) throw new Error("Este usuário não tem acesso à Central de denúncias.");
    const s: SessaoCentral = { id: String(u.id), nome: String(u.nome || e), email: e, nivel: String(u.nivel ?? ""), id_lotacao: u.id_lotacao ? String(u.id_lotacao) : null, expira: Date.now() + HORAS * 3600_000 };
    gravar(s);
    return { ok: true, sessao: s };
  } catch (x: any) {
    await signOut(getAuth(firebaseApp)).catch(() => {});
    return { ok: false, erro: x?.message || "Não foi possível entrar." };
  }
}

export async function sairCentral() { gravar(null); await signOut(getAuth(firebaseApp)).catch(() => {}); }

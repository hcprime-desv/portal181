// ONDE O SITE GUARDA A ESCOLHA DE MODELOS (layout, visual, fontes) — sites com a Configuração num documento único
// `configuracoes/geral` (Portal 181): campos `layoutHome`, `visualSite`, `fonteSite` e as cores `corSecundaria` (principal),
// `corDestaque`, `corPrimaria` (escura), `tema`. Copiado para lib/configModelos.ts por scripts/copiar-modelos-site.py
// (`--config geral`) SÓ se o site ainda não tiver um. Funciona no navegador e no servidor.
import { getDocOnce, salvarAlteracao } from "@/lib/firebase/gen";

export type EscolhaModelos = { layoutHome: string; visualSite: string; fonteSite: string };

export async function lerConfigModelos(): Promise<{ escolha: Partial<EscolhaModelos>; original: any }> {
  try {
    const d: any = await getDocOnce("configuracoes", "geral");
    return { escolha: { layoutHome: d?.layoutHome || "", visualSite: d?.visualSite || "", fonteSite: d?.fonteSite || "" }, original: d };
  } catch {
    return { escolha: {}, original: null };
  }
}

export async function gravarConfigModelos(e: EscolhaModelos, cores?: { principal: string; destaque: string; escura: string; tema: "claro" | "escuro" }) {
  const dados: Record<string, any> = { ...e };
  if (cores) Object.assign(dados, { corSecundaria: cores.principal, corDestaque: cores.destaque, corPrimaria: cores.escura, tema: cores.tema });
  await salvarAlteracao("configuracoes", "geral", dados);
  return dados;
}

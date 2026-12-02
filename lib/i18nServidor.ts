// Idioma da página no SERVIDOR (cookie `idioma-site` > Accept-Language do navegador > português) — lib/i18n.ts.
import { cookies, headers } from "next/headers";
import { COOKIE_IDIOMA, idiomaDe, traduzir, type ChaveTexto, type Idioma } from "./i18n";

export async function idiomaAtual(): Promise<Idioma> {
  const [ck, hd] = await Promise.all([cookies(), headers()]);
  return idiomaDe(ck.get(COOKIE_IDIOMA)?.value, hd.get("accept-language"));
}

/** Tradutor para componentes do servidor: `const t = await tradutor(); t("menu.inicio")`. */
export async function tradutor() {
  const idioma = await idiomaAtual();
  const t = (chave: ChaveTexto, vars?: Record<string, string | number>) => traduzir(idioma, chave, vars);
  return Object.assign(t, { idioma });
}

// PROTOCOLO ÚNICO DA PLATAFORMA (dono, 24/11/2026) — o mesmo formato de todo sistema (cópia da regra de
// @hc/nucleo/compartilhado/protocolo; o site não depende de pacote @hc/*):
//
//     AAAAMMDD.HHmmss-XXX      ex.: 20261124.143205-483
//
// Só números (fácil de anotar e ditar), horário de Brasília. Os 3 dígitos finais são SORTEADOS: erro de digitação dá
// "não encontrado" e ninguém consulta a denúncia de outra pessoa trocando o número. No site não há o contador do dia
// (o formulário público não pode reservar número no banco) — usa a hora com segundos, como os apps sem internet.
// O protocolo é o próprio id do documento em dados/{tenant}/denuncias (e do chat do site).

const p2 = (n: number) => String(n).padStart(2, "0");

function sorteio3(): string {
  try { const b = new Uint32Array(1); crypto.getRandomValues(b); return String(b[0] % 1000).padStart(3, "0"); }
  catch { return String(Math.floor(Math.random() * 1000)).padStart(3, "0"); }
}

export function gerarProtocolo(agora = Date.now()): string {
  const d = new Date(agora - 3 * 3600_000); // Brasília (UTC−3, sem horário de verão)
  return `${d.getUTCFullYear()}${p2(d.getUTCMonth() + 1)}${p2(d.getUTCDate())}.${p2(d.getUTCHours())}${p2(d.getUTCMinutes())}${p2(d.getUTCSeconds())}-${sorteio3()}`;
}

/** Lê o protocolo digitado/ditado (17 números, com ou sem pontos/traço/espaços) → forma oficial ou null. */
export function lerProtocolo(texto: unknown): string | null {
  const d = String(texto ?? "").replace(/\D/g, "");
  return d.length === 17 ? `${d.slice(0, 8)}.${d.slice(8, 14)}-${d.slice(14)}` : null;
}

import CabecalhoSecao from "./CabecalhoSecao";
// Cabeçalho das páginas internas no layout do site padrão (.pagina-cab) e o
// corpo (.section .pagina-corpo) — o mesmo do PaginaDinamica do p2pcorp.
export function CabecalhoPagina({ titulo, resumo, chamada, imagemUrl, fundoCss, liso, escuro, credito, children }: {
  titulo: string; resumo?: string; chamada?: string;
  /** imagem simples (compatível) — ou o fundo pronto em CSS (url(...) / linear-gradient(...)) */
  imagemUrl?: string | null; fundoCss?: string | null;
  /** fundo de cor/degradê (sem o véu da foto); `escuro` = letras claras */
  liso?: boolean; escuro?: boolean; credito?: string;
  children?: React.ReactNode;
}) {
  const css = fundoCss ?? (imagemUrl ? `url('${imagemUrl}')` : null);
  const classe = `pagina-cab${css ? (liso ? ` fundo-liso ${escuro ? "letras-claras" : "letras-escuras"}` : " com-imagem") : ""}`;
  return (
    <section className={classe} style={css ? ({ ["--cab-img" as any]: css } as React.CSSProperties) : undefined}>
      <div className="container">
        {chamada && <div className="eyebrow">{chamada}</div>}
        <h1>{titulo}</h1>
        {resumo && <p>{resumo}</p>}
        {children}
      </div>
      {credito && <small className="pagina-cab-credito">{credito}</small>}
    </section>
  );
}

export function CorpoPagina({ estreito = false, children }: { estreito?: boolean; children: React.ReactNode }) {
  return (
    <section className="section pagina-corpo">
      <div className={`container${estreito ? " estreito" : ""}`}>{children}</div>
    </section>
  );
}

// Imagem de fundo do cabeçalho de cada seção (public/images/secoes — geradas por IA, com a marca "Criado por IA",
// genéricas e sem rostos: servem para qualquer estado). scripts/marca-dagua-ia.py --secoes.
export const SECOES = ["procurados", "desaparecidos", "baralho", "recompensas", "noticias", "denuncie", "acompanhar", "sobre", "busca", "paginas"] as const;
export type Secao = (typeof SECOES)[number];
export const imagemSecao = (secao?: Secao | null) => (secao ? `/images/secoes/${secao}.jpg` : null);

// Atalho: cabeçalho + corpo. Com `secao`, o cabeçalho é o CONFIGURÁVEL do /admin (textos nas 3 línguas e o fundo).
export default function Pagina({ titulo, resumo, chamada, estreito, secao, children }: {
  titulo: string; resumo?: string; chamada?: string; estreito?: boolean; secao?: Secao; children: React.ReactNode;
}) {
  return (
    <>
      {secao
        ? <CabecalhoSecao secao={secao} titulo={titulo} resumo={resumo} chamada={chamada} />
        : <CabecalhoPagina titulo={titulo} resumo={resumo} chamada={chamada} />}
      <CorpoPagina estreito={estreito}>{children}</CorpoPagina>
    </>
  );
}

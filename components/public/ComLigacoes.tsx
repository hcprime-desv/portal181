// Texto do dicionário (lib/i18n.ts) com os números marcados {190}/{193}/{181} → links de ligação. Serve ao servidor e ao navegador.
export default function ComLigacoes({ texto, negrito = false }: { texto: string; negrito?: boolean }) {
  return (
    <>
      {texto.split(/(\{\d{3}\})/).map((p, i) => {
        if (!/^\{\d{3}\}$/.test(p)) return <span key={i}>{p}</span>;
        const n = p.slice(1, -1);
        return <a key={i} href={`tel:${n}`}>{negrito ? <b>{n}</b> : n}</a>;
      })}
    </>
  );
}

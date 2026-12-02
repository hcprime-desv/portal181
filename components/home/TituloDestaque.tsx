// Título do topo da página inicial escrito no /admin: "*trecho*" sai em destaque (vermelho), como o "Denuncie." padrão;
// uma quebra de linha no texto vira quebra no título. Serve ao servidor e ao navegador.
export default function TituloDestaque({ texto }: { texto: string }) {
  return (
    <>
      {texto.split("\n").map((linha, i) => (
        <span key={i}>
          {i > 0 && <br />}
          {linha.split(/(\*[^*]+\*)/).map((p, k) => (/^\*[^*]+\*$/.test(p) ? <span key={k} className="vermelho">{p.slice(1, -1)}</span> : <span key={k}>{p}</span>))}
        </span>
      ))}
    </>
  );
}

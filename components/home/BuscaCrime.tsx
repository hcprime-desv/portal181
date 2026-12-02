"use client";
// "O QUE VOCÊ QUER DENUNCIAR?" (dono, 02/12/2026 — layout Denúncia guiada): busca nas naturezas do DD360 (nome e grupo) enquanto a
// pessoa digita; escolher leva ao formulário já na etapa 2 (/denuncie?natureza=). Também o botão do assistente do chat.
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Search } from "lucide-react";
import { abrirAssistente, linkNatureza } from "@/lib/acolhimento";
import type { NaturezaSite } from "@/lib/data";

const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function BuscaCrime({ naturezas }: { naturezas: NaturezaSite[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const achadas = useMemo(() => {
    const t = semAcento(q.trim());
    return t.length < 2 ? [] : naturezas.filter((n) => semAcento(`${n.nome} ${n.classe}`).includes(t)).slice(0, 7);
  }, [q, naturezas]);
  return (
    <form className="gd-busca" role="search" onSubmit={(e) => { e.preventDefault(); router.push(achadas[0] ? linkNatureza(achadas[0].nome) : "/denuncie"); }}>
      <div className="gd-busca-campo">
        <Search size={18} aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="O que você quer denunciar? Ex.: tráfico, golpe pelo Pix, arma" aria-label="O que você quer denunciar?" />
        <button type="submit" className="btn btn-red">Buscar</button>
      </div>
      {achadas.length > 0 && (
        <ul className="gd-sugestoes">
          {achadas.map((n) => <li key={n.id}><Link href={linkNatureza(n.nome)}><b>{n.nome}</b><small>{n.classe}</small><ChevronRight size={16} /></Link></li>)}
        </ul>
      )}
    </form>
  );
}

export function BotaoAssistente({ nome, imagem }: { nome: string; imagem: string }) {
  return (
    <button type="button" className="gd-assistente" onClick={abrirAssistente}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imagem} alt="" />
      <span><b>Não sabe qual é o crime? Converse com o {nome}</b><small>Conte com suas palavras. Ele ajuda a montar a denúncia.</small></span>
      <ChevronRight size={20} />
    </button>
  );
}

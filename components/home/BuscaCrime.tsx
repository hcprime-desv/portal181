"use client";
// "O QUE VOCÊ QUER DENUNCIAR?" (dono, 02/12/2026 — layout Denúncia guiada): busca nas naturezas do DD360 (nome e grupo) enquanto a
// pessoa digita; escolher leva ao formulário já na etapa 2 (/denuncie?natureza=). Também o botão do assistente do chat.
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Search } from "lucide-react";
import { abrirAssistente, linkNatureza } from "@/lib/acolhimento";
import type { NaturezaSite } from "@/lib/data";
import { useIdioma } from "@/components/public/Idioma";
import { nomeNoIdioma } from "@/lib/i18n";

const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function BuscaCrime({ naturezas }: { naturezas: NaturezaSite[] }) {
  const router = useRouter();
  const { t, idioma } = useIdioma();
  const [q, setQ] = useState("");
  const achadas = useMemo(() => {
    // acha pelo nome em português E no idioma da tela (nome_en/nome_es da natureza)
    const termo = semAcento(q.trim());
    return termo.length < 2 ? [] : naturezas.filter((n) => semAcento(`${n.nome} ${n.classe} ${n.nomeTr?.en || ""} ${n.nomeTr?.es || ""} ${n.classeTr?.en || ""} ${n.classeTr?.es || ""}`).includes(termo)).slice(0, 7);
  }, [q, naturezas]);
  return (
    <form className="gd-busca" role="search" onSubmit={(e) => { e.preventDefault(); router.push(achadas[0] ? linkNatureza(achadas[0].nome) : "/denuncie"); }}>
      <div className="gd-busca-campo">
        <Search size={18} aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("gd.busca")} aria-label={t("gd.oQue")} />
        <button type="submit" className="btn btn-red">{t("gd.buscar")}</button>
      </div>
      {achadas.length > 0 && (
        <ul className="gd-sugestoes">
          {achadas.map((n) => <li key={n.id}><Link href={linkNatureza(n.nome)}><b>{nomeNoIdioma(idioma, n.nome, n.nomeTr)}</b><small>{nomeNoIdioma(idioma, n.classe, n.classeTr)}</small><ChevronRight size={16} /></Link></li>)}
        </ul>
      )}
    </form>
  );
}

export function BotaoAssistente({ nome, imagem }: { nome: string; imagem: string }) {
  const { t } = useIdioma();
  return (
    <button type="button" className="gd-assistente" onClick={abrirAssistente}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imagem} alt="" />
      <span><b>{t("gd.assistente", { nome })}</b><small>{t("gd.assistenteSub")}</small></span>
      <ChevronRight size={20} />
    </button>
  );
}

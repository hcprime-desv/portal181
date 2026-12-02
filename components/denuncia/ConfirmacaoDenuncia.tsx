"use client";
// CONFIRMAÇÃO DA DENÚNCIA (dono, 02/12/2026 — proposta de modernização): o protocolo com "Copiar" e a orientação de guardar em local
// seguro. Duas versões: a NORMAL (assistente comemorando, "Obrigado por ajudar") e a dos TEMAS SENSÍVEIS (violência contra a mulher,
// criança, sexual, homicídio… — lib/acolhimento.ts#ehTemaSensivel): SEM comemoração, assistente acolhedor, "Você fez a coisa certa",
// os CANAIS DE APOIO (Configuração) e o "Sair rápido". O protocolo do site já tem os 3 dígitos sorteados no fim (lib/protocolo.ts):
// é ele que protege o acompanhamento — não há "código secreto" separado.
import Link from "next/link";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useConfiguracao } from "@/components/public/AoVivo";
import SairRapido from "@/components/public/SairRapido";
import { assistente, canaisApoio } from "@/lib/acolhimento";
import { useIdioma } from "@/components/public/Idioma";
import type { ChaveTexto } from "@/lib/i18n";

function Copiar({ texto }: { texto: string }) {
  const [ok, setOk] = useState(false);
  const { t } = useIdioma();
  return (
    <button type="button" className="btn btn-outline dz-copiar" onClick={async () => { try { await navigator.clipboard.writeText(texto); setOk(true); setTimeout(() => setOk(false), 2500); } catch { /* */ } }}>
      {ok ? <><Check size={16} /> {t("c.copiado")}</> : <><Copy size={16} /> {t("c.copiar")}</>}
    </button>
  );
}

export default function ConfirmacaoDenuncia({ protocolo, sensivel = false, onNovaDenuncia }: { protocolo: string; sensivel?: boolean; onNovaDenuncia: () => void }) {
  const c = useConfiguracao();
  const a = assistente(c);
  const { t } = useIdioma();
  // canais de apoio: os textos padrão têm tradução; os escritos no /admin ficam como estão
  const textoCanal = (tx: string) => { const k = `apoio.${tx}` as ChaveTexto; const r = t(k); return r === k ? tx : r; };
  const canais = sensivel ? canaisApoio(c) : [];
  return (
    <div className={`dz-confirma${sensivel ? " sensivel" : ""}`}>
      {sensivel && <div className="dz-confirma-sair"><SairRapido /></div>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="dz-mascote" src={sensivel ? a.acolhedor : a.comemorando} alt={a.nome} />
      <h2>{sensivel ? t("c.recebemos") : t("c.enviada")}</h2>
      <p className="dz-confirma-txt">
        {sensivel ? t("c.certa") : t("c.obrigado")}
      </p>
      <div className="dz-protocolo">
        <div><small>{t("c.protocolo")}</small><b>{protocolo}</b></div>
        <Copiar texto={protocolo} />
      </div>
      <div className="dz-guarde">
        <b>{t("c.guarde")}</b> {t("c.guardeTxt")}
      </div>
      {canais.length > 0 && (
        <div className="dz-apoio">
          <b>{t("c.apoio")}</b>
          <ul>{canais.map((x) => <li key={x.numero}><a href={`tel:${x.numero.replace(/\D/g, "")}`}>{x.numero}</a> · {textoCanal(x.texto)}</li>)}</ul>
        </div>
      )}
      <div className="dz-confirma-acoes">
        <Link href={`/acompanhar?protocolo=${encodeURIComponent(protocolo)}`} className="btn btn-red">{t("c.acompanhar")}</Link>
        <Link href="/" className="btn btn-outline">{t("c.inicio")}</Link>
        <button type="button" className="btn btn-outline" onClick={onNovaDenuncia}>{t("c.outra")}</button>
      </div>
    </div>
  );
}

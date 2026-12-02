"use client";

import { lerProtocolo } from "@/lib/protocolo";
import { useEffect, useRef, useState } from "react";
// denúncias ficam no banco do DD360 (lib/firebase/gen.ts → BASE_DENUNCIA)
import { noDD } from "@/lib/firebase/gen";
import { ensureAnonAuth } from "@/lib/firebase/auth";
import { statusPublico } from "@/lib/statusDenuncia";
import Captcha, { type CaptchaHandle } from "@/components/common/Captcha";
import type { StatusDenuncia, DenunciaRegistro } from "@/types/denuncia";
import { useIdioma } from "@/components/public/Idioma";

const ETAPAS = [
  { status: "recebida", label: "st.recebida" },
  { status: "em_analise", label: "st.em_analise" },
  { status: "encaminhada", label: "st.encaminhada" },
  { status: "em_apuracao", label: "st.em_apuracao" },
  { status: "concluida", label: "st.concluida" },
] as const satisfies readonly { status: StatusDenuncia; label: string }[];

interface Resultado {
  protocolo: string;
  status: StatusDenuncia;
  historico: { status: StatusDenuncia; data: number }[];
}

export default function AcompanharForm() {
  const { t } = useIdioma();
  const [protocolo, setProtocolo] = useState("");
  const [captchaValido, setCaptchaValido] = useState(false);
  const captchaRef = useRef<CaptchaHandle>(null);
  // Só é setado depois de uma consulta com captcha válido — a partir daí
  // vira um listener (useEffect abaixo), então mudanças de status feitas
  // na apuração operacional (DD360) aparecem aqui sem precisar consultar
  // de novo. O captcha protege a BUSCA inicial (desencoraja varredura de
  // protocolo em protocolo), não o acompanhamento em si.
  const [protocoloConfirmado, setProtocoloConfirmado] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [complemento, setComplemento] = useState("");
  const [complementoEnviado, setComplementoEnviado] = useState(false);
  // ?protocolo= (link da confirmação e do "Acompanhe sua denúncia" da página inicial) já vem preenchido
  useEffect(() => { try { const p = new URLSearchParams(window.location.search).get("protocolo"); if (p) setProtocolo(p); } catch { /* */ } }, []);

  useEffect(() => {
    if (!protocoloConfirmado) return;
    const unsub = noDD.getDocOn("denuncias", protocoloConfirmado, (doc: (DenunciaRegistro & { id: string }) | null) => {
      if (!doc) {
        setResultado(null);
        setErro(t("a.naoEncontrado"));
        return;
      }
      // O status "bonito" pro cidadão vem sempre de `status_denuncia`
      // (vocabulário operacional real) — nunca do `status` gravado
      // ("novo"/"finalizado"...), que é interno da apuração.
      setResultado({
        protocolo: doc.id,
        status: statusPublico(doc.status_denuncia),
        historico: doc.historico,
      });
    });
    return () => unsub();
  }, [protocoloConfirmado]);

  async function consultar() {
    if (!captchaValido) return;
    setCarregando(true);
    setErro(null);
    setResultado(null);
    setComplementoEnviado(false);
    try {
      await ensureAnonAuth();
      const lido = lerProtocolo(protocolo);
      if (!lido) { setErro(t("a.invalido")); setProtocoloConfirmado(null); return; }
      const doc = (await noDD.getDocOnce("denuncias", lido)) as (DenunciaRegistro & { id: string }) | null;
      if (!doc) {
        setErro(t("a.naoEncontrado"));
        setProtocoloConfirmado(null);
        return;
      }
      setProtocoloConfirmado(doc.id);
    } catch (e: any) {
      console.error(e);
      setErro(t("a.erro"));
    } finally {
      setCarregando(false);
      captchaRef.current?.regenerar();
      setCaptchaValido(false);
    }
  }

  async function enviarComplemento() {
    if (!complemento.trim() || !resultado) return;
    try {
      await ensureAnonAuth();
      const doc = (await noDD.getDocOnce("denuncias", resultado.protocolo)) as (DenunciaRegistro & { id: string }) | null;
      if (!doc) return;
      await noDD.atualizar("denuncias", resultado.protocolo, {
        complementos: [...(doc.complementos ?? []), { texto: complemento, data: Date.now() }],
        atualizadaEm: Date.now(),
      });
      setComplementoEnviado(true);
      setComplemento("");
    } catch (e) {
      console.error(e);
    }
  }

  const indiceAtual = resultado ? ETAPAS.findIndex((e) => e.status === resultado.status) : -1;

  return (
    <div className="track">
      <div className="panel">
        <div className="panel-body">
          <div className="field">
            <label>{t("a.numero")}</label>
            <input
              value={protocolo}
              onChange={(e) => setProtocolo(e.target.value)}
              placeholder="20261124.143205-483"
            />
          </div>
          <Captcha ref={captchaRef} onChange={setCaptchaValido} className="field" />
          {erro && <p style={{ color: "var(--red)", fontWeight: 700, marginTop: 12 }}>{erro}</p>}
          <button
            type="button"
            className="btn btn-blue"
            style={{ width: "100%", marginTop: 18 }}
            onClick={consultar}
            disabled={carregando || !protocolo || !captchaValido}
          >
            {carregando ? t("a.consultando") : t("a.consultar")}
          </button>
        </div>
      </div>

      <div className="panel">
        <div className="panel-body">
          <h3>{t("a.situacao")}</h3>
          {!resultado && <p style={{ color: "var(--muted)" }}>{t("a.informe")}</p>}
          {resultado && (
            <>
              <div className="timeline">
                {ETAPAS.map((etapa, i) => (
                  <div
                    className={`event${i < indiceAtual ? " done" : i === indiceAtual ? " current" : ""}`}
                    key={etapa.status}
                  >
                    <strong>{t(etapa.label)}</strong>
                    {i === indiceAtual && <small>{t("a.atual")}</small>}
                  </div>
                ))}
              </div>

              {!complementoEnviado ? (
                <div style={{ marginTop: 16 }}>
                  <div className="field full">
                    <label>{t("a.novas")}</label>
                    <textarea
                      value={complemento}
                      onChange={(e) => setComplemento(e.target.value)}
                      placeholder={t("a.novasPh")}
                    />
                  </div>
                  <button type="button" className="btn btn-outline" onClick={enviarComplemento}>
                    {t("a.enviarComp")}
                  </button>
                </div>
              ) : (
                <p style={{ color: "var(--green)", fontWeight: 700, marginTop: 16 }}>
                  {t("a.compOk")}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

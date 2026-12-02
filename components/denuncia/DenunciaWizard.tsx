"use client";

// FORMULÁRIO DE DENÚNCIA EM 4 ETAPAS (dono, 02/12/2026 — proposta de modernização: curto, pensado para o celular):
//   1. O que você quer denunciar (busca + grupos = classes das naturezas do DD360)  2. Onde e quando
//   3. O que aconteceu (relato com contador, as perguntas próprias da natureza, envolvidos e veículos)  4. Provas e envio
// Topo com o tipo escolhido + "Denúncia anônima" + SAIR RÁPIDO; barra de progresso; RASCUNHO na aba (Voltar/recarregar não perde o
// que foi escrito; o Sair rápido apaga); fotos SEM metadados (localização) — lib/acolhimento.ts. Grava no DD360 no formato da Central
// (lib/denunciaClient.ts). A confirmação muda nos TEMAS SENSÍVEIS (sem comemoração, com os canais de apoio).
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ChevronLeft, Paperclip, Plus, Search, ShieldCheck, Trash2 } from "lucide-react";
import { ETAPAS, ETAPAS_TXT, OPCOES_QUANDO, QUANDO_TXT, WIZARD_INICIAL, type WizardState } from "@/types/wizard";
import { useIdioma } from "@/components/public/Idioma";
import { nomeNoIdioma } from "@/lib/i18n";
import ConfirmacaoDenuncia from "./ConfirmacaoDenuncia";
import Captcha, { type CaptchaHandle } from "@/components/common/Captcha";
import SairRapido from "@/components/public/SairRapido";
import ComLigacoes from "@/components/public/ComLigacoes";
import { useConfiguracao } from "@/components/public/AoVivo";
import { registrarDenuncia } from "@/lib/denunciaClient";
import { registrarEvento } from "@/lib/audiencia";
import { gruposDeNaturezas, subscribeNaturezasSite, type NaturezaSite } from "@/lib/data";
import { uploadFile, formatBytes } from "@/lib/firebase/gen";
import { CHAVE_RASCUNHO, ehTemaSensivel, semMetadados } from "@/lib/acolhimento";

const MAX_RELATO = 4000;
const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function DenunciaWizard({ naturezaInicial = "" }: { naturezaInicial?: string }) {
  const config = useConfiguracao();
  const { t, idioma } = useIdioma();
  const nomeTipo = (n?: NaturezaSite) => (n ? nomeNoIdioma(idioma, n.nome, n.nomeTr) : dados.natureza);
  const [naturezas, setNaturezas] = useState<NaturezaSite[]>([]);
  useEffect(() => subscribeNaturezasSite(setNaturezas), []);

  const [passo, setPasso] = useState(1);
  const [dados, setDados] = useState<WizardState>(WIZARD_INICIAL);
  const [busca, setBusca] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<{ protocolo: string; sensivel: boolean } | null>(null);
  const [captchaValido, setCaptchaValido] = useState(false);
  const captchaRef = useRef<CaptchaHandle>(null);
  const jaContouInicioRef = useRef(false);
  const topoRef = useRef<HTMLDivElement>(null);

  // rascunho da aba: volta ao recarregar; natureza da URL (?natureza=) pula direto para a etapa 2
  useEffect(() => {
    try {
      const r = JSON.parse(sessionStorage.getItem(CHAVE_RASCUNHO) || "null");
      if (r?.dados && !naturezaInicial) { setDados({ ...WIZARD_INICIAL, ...r.dados, enviandoAnexo: false }); setPasso(r.passo || 1); return; }
    } catch { /* sem rascunho */ }
    if (naturezaInicial) { setDados((d) => ({ ...d, natureza: naturezaInicial })); setPasso(2); }
  }, [naturezaInicial]);
  useEffect(() => {
    try { if (!resultado) sessionStorage.setItem(CHAVE_RASCUNHO, JSON.stringify({ passo, dados: { ...dados, enviandoAnexo: false } })); } catch { /* */ }
  }, [passo, dados, resultado]);

  const escolhida = naturezas.find((n) => n.nome === dados.natureza);
  // a classe da natureza escolhida (chega depois das naturezas carregarem quando veio pela URL)
  useEffect(() => { if (escolhida && escolhida.classe !== dados.classe) setDados((d) => ({ ...d, classe: escolhida.classe })); }, [escolhida, dados.classe]);

  const grupos = useMemo(() => {
    const termo = semAcento(busca.trim());
    // a busca acha pelo nome em português E no idioma da tela
    const filtradas = termo ? naturezas.filter((n) => semAcento(`${n.nome} ${n.classe} ${n.nomeTr?.en || ""} ${n.nomeTr?.es || ""} ${n.classeTr?.en || ""} ${n.classeTr?.es || ""}`).includes(termo)) : naturezas;
    return gruposDeNaturezas(filtradas);
  }, [naturezas, busca]);

  function set<K extends keyof WizardState>(campo: K, valor: WizardState[K]) { setDados((d) => ({ ...d, [campo]: valor })); }
  const irPara = (p: number) => { setErro(null); setPasso(p); topoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  function proximo() {
    if (passo === 1 && !dados.natureza) return setErro(t("f.e1.erro"));
    if (passo === 3 && dados.relato.trim().length < 10) return setErro(t("f.e3.erro"));
    if (passo === 1 && !jaContouInicioRef.current) { jaContouInicioRef.current = true; registrarEvento("denunciaIniciada"); }
    irPara(Math.min(passo + 1, ETAPAS.length));
  }

  // sobe já na seleção (o usuário vê o anexo confirmado antes de enviar); FOTOS sem metadados
  async function onSelecionarArquivos(arquivos: FileList | null) {
    if (!arquivos || arquivos.length === 0) return;
    setErro(null);
    setDados((d) => ({ ...d, enviandoAnexo: true }));
    try {
      const novos = await Promise.all(Array.from(arquivos).map(async (original) => {
        const file = await semMetadados(original);
        return { nome: file.name, tipo: file.type || "arquivo", tamanho: formatBytes(file.size), url: await uploadFile(file), dataUpload: Date.now() };
      }));
      setDados((d) => ({ ...d, anexos: [...d.anexos, ...novos], enviandoAnexo: false }));
    } catch (e) {
      console.error(e);
      setErro(t("f.anexoErro"));
      setDados((d) => ({ ...d, enviandoAnexo: false }));
    }
  }

  async function enviar() {
    if (!captchaValido) return;
    setEnviando(true);
    setErro(null);
    try {
      const registro = await registrarDenuncia({
        natureza: dados.natureza, relato: dados.relato,
        municipio: dados.municipio || undefined, bairro: dados.bairro || undefined, endereco: dados.endereco || undefined,
        envolvidos: dados.envolvidos.length ? dados.envolvidos : undefined, veiculos: dados.veiculos.length ? dados.veiculos : undefined,
        anexos: dados.anexos.length ? dados.anexos : undefined, campos: dados.campos, quando: dados.quando || undefined,
      });
      try { sessionStorage.removeItem(CHAVE_RASCUNHO); } catch { /* */ }
      setResultado({ ...registro, sensivel: ehTemaSensivel(dados.natureza, dados.classe, config) });
      topoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) {
      console.error(e);
      setErro(t("f.erroEnvio"));
      captchaRef.current?.regenerar();
      setCaptchaValido(false);
    } finally {
      setEnviando(false);
    }
  }

  if (resultado) {
    return (
      <div ref={topoRef}>
        <ConfirmacaoDenuncia protocolo={resultado.protocolo} sensivel={resultado.sensivel}
          onNovaDenuncia={() => { setResultado(null); setDados(WIZARD_INICIAL); setPasso(1); }} />
      </div>
    );
  }

  const pct = Math.round((passo / ETAPAS.length) * 100);
  return (
    <div className="dz-form" ref={topoRef}>
      <div className="dz-topo">
        {passo > 1 ? <button type="button" className="dz-voltar" onClick={() => irPara(passo - 1)} aria-label={t("f.voltar")}><ChevronLeft size={22} /></button> : <span />}
        <div className="dz-titulo">
          <b>{dados.natureza ? nomeTipo(escolhida) : t("f.nova")}</b>
          <span><ShieldCheck size={13} /> {t("f.anonima")}</span>
        </div>
        <SairRapido />
      </div>

      <div className="dz-progresso" aria-label={t("f.etapa", { n: passo, t: ETAPAS.length })}>
        <div className="dz-progresso-txt"><span>{t("f.etapa", { n: passo, t: ETAPAS.length })}: <b>{t(ETAPAS_TXT[passo - 1])}</b></span><span>{pct}%</span></div>
        <div className="dz-barras">{ETAPAS.map((e, i) => <i key={e} className={i < passo ? "feita" : ""} />)}</div>
      </div>

      <div className="dz-corpo">
        {passo === 1 && (
          <>
            <h2>{t("gd.oQue")}</h2>
            <p className="dz-dica">{t("f.e1.dica")}</p>
            <label className="dz-busca"><Search size={18} /><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={t("f.e1.busca")} aria-label={t("f.e1.busca")} /></label>
            {grupos.map((g) => (
              <div key={g.classe} className="dz-grupo">
                <h3>{nomeNoIdioma(idioma, g.classe, g.classeTr)}</h3>
                <div className="dz-chips">
                  {g.naturezas.map((n) => (
                    <button key={n.id} type="button" className={`dz-chip${dados.natureza === n.nome ? " sel" : ""}`}
                      onClick={() => setDados((d) => ({ ...d, natureza: n.nome, classe: n.classe, campos: d.natureza === n.nome ? d.campos : {} }))}>{nomeTipo(n)}</button>
                  ))}
                </div>
              </div>
            ))}
            {!grupos.length && <p className="dz-dica">{t("f.e1.nada", { q: busca })}</p>}
          </>
        )}

        {passo === 2 && (
          <>
            <h2>{t("f.e2.titulo")}</h2>
            <p className="dz-dica">{t("f.e2.dica")}</p>
            <div className="dz-chips" role="radiogroup" aria-label={t("f.quando")}>
              {OPCOES_QUANDO.map((q) => <button key={q} type="button" role="radio" aria-checked={dados.quando === q} className={`dz-chip${dados.quando === q ? " sel" : ""}`} onClick={() => set("quando", dados.quando === q ? "" : q)}>{t(QUANDO_TXT[q])}</button>)}
            </div>
            {dados.quando === "Está acontecendo agora" && (
              <div className="dz-alerta"><AlertTriangle size={18} /> <ComLigacoes texto={t("f.e2.perigo")} /></div>
            )}
            <div className="form-grid" style={{ marginTop: 16 }}>
              <div className="field"><label>{t("f.municipio")}</label><input value={dados.municipio} onChange={(e) => set("municipio", e.target.value)} /></div>
              <div className="field"><label>{t("f.bairro")}</label><input value={dados.bairro} onChange={(e) => set("bairro", e.target.value)} /></div>
              <div className="field full"><label>{t("f.endereco")}</label><input value={dados.endereco} onChange={(e) => set("endereco", e.target.value)} placeholder={t("f.enderecoPh")} /></div>
            </div>
          </>
        )}

        {passo === 3 && (
          <>
            <h2>{t("f.e3.titulo")}</h2>
            <p className="dz-dica">{t("f.e3.dica")}</p>
            <div className="field full">
              <textarea value={dados.relato} maxLength={MAX_RELATO} onChange={(e) => set("relato", e.target.value)} placeholder={t("f.e3.ph")} aria-label={t("f.relato")} />
              <small className="dz-contador">{dados.relato.length} / {MAX_RELATO.toLocaleString(idioma === "pt" ? "pt-BR" : idioma)}</small>
            </div>
            {escolhida && escolhida.campos.length > 0 && (
              <div className="form-grid">
                {escolhida.campos.map((c) => (
                  <div key={c.nome} className="field"><label>{nomeNoIdioma(idioma, c.rotulo, c.rotuloTr)}</label>
                    <input value={dados.campos[c.nome] ?? ""} onChange={(e) => set("campos", { ...dados.campos, [c.nome]: e.target.value })} /></div>
                ))}
              </div>
            )}
            <details className="dz-mais" open={dados.envolvidos.length > 0 || dados.veiculos.length > 0}>
              <summary>{t("f.e3.mais")}</summary>
              {dados.envolvidos.map((env, i) => (
                <div className="form-grid" key={`e${i}`}>
                  <div className="field"><label>{t("f.envNome")}</label><input value={env.nome ?? ""} onChange={(e) => { const l = [...dados.envolvidos]; l[i] = { ...l[i], nome: e.target.value }; set("envolvidos", l); }} /></div>
                  <div className="field"><label>{t("f.envCarac")}</label><input value={env.caracteristicas ?? ""} onChange={(e) => { const l = [...dados.envolvidos]; l[i] = { ...l[i], caracteristicas: e.target.value }; set("envolvidos", l); }} /></div>
                  <button type="button" className="btn btn-outline full" onClick={() => set("envolvidos", dados.envolvidos.filter((_, x) => x !== i))}><Trash2 size={16} /> Remover</button>
                </div>
              ))}
              {dados.veiculos.map((v, i) => (
                <div className="form-grid" key={`v${i}`}>
                  <div className="field"><label>{t("f.placa")}</label><input value={v.placa ?? ""} onChange={(e) => { const l = [...dados.veiculos]; l[i] = { ...l[i], placa: e.target.value }; set("veiculos", l); }} /></div>
                  <div className="field"><label>{t("f.modelo")}</label><input value={v.modelo ?? ""} onChange={(e) => { const l = [...dados.veiculos]; l[i] = { ...l[i], modelo: e.target.value }; set("veiculos", l); }} /></div>
                  <button type="button" className="btn btn-outline full" onClick={() => set("veiculos", dados.veiculos.filter((_, x) => x !== i))}><Trash2 size={16} /> Remover</button>
                </div>
              ))}
              <div className="dz-acoes-mais">
                <button type="button" className="btn btn-outline" onClick={() => set("envolvidos", [...dados.envolvidos, {}])}><Plus size={16} /> {t("f.envolvido")}</button>
                <button type="button" className="btn btn-outline" onClick={() => set("veiculos", [...dados.veiculos, {}])}><Plus size={16} /> {t("f.veiculo")}</button>
              </div>
            </details>
          </>
        )}

        {passo === 4 && (
          <>
            <h2>{t("f.e4.titulo")}</h2>
            <label className={`dz-anexar${dados.enviandoAnexo ? " ocupado" : ""}`}>
              <Plus size={22} />
              <span><b>{t("f.anexar")}</b><small>{t("f.anexarSub")}</small></span>
              <input type="file" multiple disabled={dados.enviandoAnexo} onChange={(e) => { onSelecionarArquivos(e.target.files); e.target.value = ""; }} />
            </label>
            {dados.enviandoAnexo && <p className="dz-dica">{t("f.enviando")}</p>}
            {dados.anexos.length > 0 && (
              <ul className="dz-anexos">
                {dados.anexos.map((a, i) => (
                  <li key={a.url}><Paperclip size={14} /> {a.nome} <small>({a.tamanho})</small>
                    <button type="button" onClick={() => set("anexos", dados.anexos.filter((_, x) => x !== i))}>{t("f.removerAnexo")}</button></li>
                ))}
              </ul>
            )}
            <div className="dz-revisao">
              <div><small>{t("f.tipo")}</small><b>{nomeTipo(escolhida)}</b></div>
              <div><small>{t("f.quando")}</small><b>{dados.quando ? t(QUANDO_TXT[dados.quando as keyof typeof QUANDO_TXT] ?? "f.naoInformado") : t("f.naoInformado")}</b></div>
              <div><small>{t("f.local")}</small><b>{[dados.endereco, dados.bairro, dados.municipio].filter(Boolean).join(", ") || t("f.naoInformado")}</b></div>
              <div className="dz-rev-relato"><small>{t("f.relato")}</small><p>{dados.relato}</p></div>
            </div>
            <p className="dz-dica">{t("f.e4.dica")}</p>
            <Captcha ref={captchaRef} onChange={setCaptchaValido} className="field" />
          </>
        )}

        {erro && <p className="dz-erro" role="alert">{erro}</p>}
      </div>

      <div className="dz-rodape">
        {passo > 1 ? <button type="button" className="btn btn-outline" onClick={() => irPara(passo - 1)} disabled={enviando}>{t("f.voltar")}</button> : <span />}
        {passo < ETAPAS.length
          ? <button type="button" className="btn btn-red" onClick={proximo} disabled={dados.enviandoAnexo}>{t("f.continuar")}</button>
          : <button type="button" className="btn btn-red" onClick={enviar} disabled={enviando || dados.enviandoAnexo || !captchaValido}>{enviando ? t("f.enviando") : t("f.enviar")}</button>}
      </div>
    </div>
  );
}

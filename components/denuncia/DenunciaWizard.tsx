"use client";

// FORMULÁRIO DE DENÚNCIA EM 4 ETAPAS (dono, 02/12/2026 — proposta de modernização: curto, pensado para o celular):
//   1. O que você quer denunciar (busca + grupos = classes das naturezas do DD360)  2. Onde e quando
//   3. O que aconteceu (relato com contador, as perguntas próprias da natureza, envolvidos e veículos)  4. Provas e envio
// Topo com o tipo escolhido + "Denúncia anônima" + SAIR RÁPIDO; barra de progresso; RASCUNHO na aba (Voltar/recarregar não perde o
// que foi escrito; o Sair rápido apaga); fotos SEM metadados (localização) — lib/acolhimento.ts. Grava no DD360 no formato da Central
// (lib/denunciaClient.ts). A confirmação muda nos TEMAS SENSÍVEIS (sem comemoração, com os canais de apoio).
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ChevronLeft, Paperclip, Plus, Search, ShieldCheck, Trash2 } from "lucide-react";
import { ETAPAS, OPCOES_QUANDO, WIZARD_INICIAL, type WizardState } from "@/types/wizard";
import ConfirmacaoDenuncia from "./ConfirmacaoDenuncia";
import Captcha, { type CaptchaHandle } from "@/components/common/Captcha";
import SairRapido from "@/components/public/SairRapido";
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
    const filtradas = termo ? naturezas.filter((n) => semAcento(`${n.nome} ${n.classe}`).includes(termo)) : naturezas;
    return gruposDeNaturezas(filtradas);
  }, [naturezas, busca]);

  function set<K extends keyof WizardState>(campo: K, valor: WizardState[K]) { setDados((d) => ({ ...d, [campo]: valor })); }
  const irPara = (p: number) => { setErro(null); setPasso(p); topoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  function proximo() {
    if (passo === 1 && !dados.natureza) return setErro("Escolha o que você quer denunciar.");
    if (passo === 3 && dados.relato.trim().length < 10) return setErro("Conte com um pouco mais de detalhes o que aconteceu.");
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
      setErro("Não foi possível enviar o(s) arquivo(s). Tente novamente.");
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
      setErro("Não foi possível registrar a denúncia agora. Tente novamente.");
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
        {passo > 1 ? <button type="button" className="dz-voltar" onClick={() => irPara(passo - 1)} aria-label="Voltar"><ChevronLeft size={22} /></button> : <span />}
        <div className="dz-titulo">
          <b>{dados.natureza || "Nova denúncia"}</b>
          <span><ShieldCheck size={13} /> Denúncia anônima</span>
        </div>
        <SairRapido />
      </div>

      <div className="dz-progresso" aria-label={`Etapa ${passo} de ${ETAPAS.length}`}>
        <div className="dz-progresso-txt"><span>Etapa {passo} de {ETAPAS.length}: <b>{ETAPAS[passo - 1]}</b></span><span>{pct}%</span></div>
        <div className="dz-barras">{ETAPAS.map((e, i) => <i key={e} className={i < passo ? "feita" : ""} />)}</div>
      </div>

      <div className="dz-corpo">
        {passo === 1 && (
          <>
            <h2>O que você quer denunciar?</h2>
            <p className="dz-dica">Escolha o tipo. Não achou? Use <b>Outros crimes</b> ou converse com o assistente no botão do canto da tela.</p>
            <label className="dz-busca"><Search size={18} /><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Ex.: tráfico, golpe pelo Pix, arma, maus-tratos" aria-label="Buscar o tipo de crime" /></label>
            {grupos.map((g) => (
              <div key={g.classe} className="dz-grupo">
                <h3>{g.classe}</h3>
                <div className="dz-chips">
                  {g.naturezas.map((n) => (
                    <button key={n.id} type="button" className={`dz-chip${dados.natureza === n.nome ? " sel" : ""}`}
                      onClick={() => setDados((d) => ({ ...d, natureza: n.nome, classe: n.classe, campos: d.natureza === n.nome ? d.campos : {} }))}>{n.nome}</button>
                  ))}
                </div>
              </div>
            ))}
            {!grupos.length && <p className="dz-dica">Nada encontrado para “{busca}”. Tente outra palavra ou escolha <b>Outros crimes</b>.</p>}
          </>
        )}

        {passo === 2 && (
          <>
            <h2>Onde e quando aconteceu?</h2>
            <p className="dz-dica">Preencha o que souber. Não é preciso o endereço exato: um ponto de referência já ajuda.</p>
            <div className="dz-chips" role="radiogroup" aria-label="Quando aconteceu">
              {OPCOES_QUANDO.map((q) => <button key={q} type="button" role="radio" aria-checked={dados.quando === q} className={`dz-chip${dados.quando === q ? " sel" : ""}`} onClick={() => set("quando", dados.quando === q ? "" : q)}>{q}</button>)}
            </div>
            {dados.quando === "Está acontecendo agora" && (
              <div className="dz-alerta"><AlertTriangle size={18} /> Se alguém corre perigo agora, ligue <a href="tel:190">190</a> (Polícia) ou <a href="tel:193">193</a> (Bombeiros). Depois, continue a denúncia.</div>
            )}
            <div className="form-grid" style={{ marginTop: 16 }}>
              <div className="field"><label>Município</label><input value={dados.municipio} onChange={(e) => set("municipio", e.target.value)} /></div>
              <div className="field"><label>Bairro</label><input value={dados.bairro} onChange={(e) => set("bairro", e.target.value)} /></div>
              <div className="field full"><label>Endereço / ponto de referência</label><input value={dados.endereco} onChange={(e) => set("endereco", e.target.value)} placeholder="Rua, número, perto de quê" /></div>
            </div>
          </>
        )}

        {passo === 3 && (
          <>
            <h2>Conte o que você sabe</h2>
            <p className="dz-dica">Quanto mais detalhes, melhor. <b>Não escreva o seu nome</b> nem nada que identifique você.</p>
            <div className="field full">
              <textarea value={dados.relato} maxLength={MAX_RELATO} onChange={(e) => set("relato", e.target.value)} placeholder="O que aconteceu, quem faz, como, com que frequência..." aria-label="Relato" />
              <small className="dz-contador">{dados.relato.length} / {MAX_RELATO.toLocaleString("pt-BR")}</small>
            </div>
            {escolhida && escolhida.campos.length > 0 && (
              <div className="form-grid">
                {escolhida.campos.map((c) => (
                  <div key={c.nome} className="field"><label>{c.rotulo}</label>
                    <input value={dados.campos[c.nome] ?? ""} onChange={(e) => set("campos", { ...dados.campos, [c.nome]: e.target.value })} /></div>
                ))}
              </div>
            )}
            <details className="dz-mais" open={dados.envolvidos.length > 0 || dados.veiculos.length > 0}>
              <summary>Sabe quem está envolvido ou algum veículo? (opcional)</summary>
              {dados.envolvidos.map((env, i) => (
                <div className="form-grid" key={`e${i}`}>
                  <div className="field"><label>Nome ou apelido</label><input value={env.nome ?? ""} onChange={(e) => { const l = [...dados.envolvidos]; l[i] = { ...l[i], nome: e.target.value }; set("envolvidos", l); }} /></div>
                  <div className="field"><label>Características / rede social</label><input value={env.caracteristicas ?? ""} onChange={(e) => { const l = [...dados.envolvidos]; l[i] = { ...l[i], caracteristicas: e.target.value }; set("envolvidos", l); }} /></div>
                  <button type="button" className="btn btn-outline full" onClick={() => set("envolvidos", dados.envolvidos.filter((_, x) => x !== i))}><Trash2 size={16} /> Remover</button>
                </div>
              ))}
              {dados.veiculos.map((v, i) => (
                <div className="form-grid" key={`v${i}`}>
                  <div className="field"><label>Placa</label><input value={v.placa ?? ""} onChange={(e) => { const l = [...dados.veiculos]; l[i] = { ...l[i], placa: e.target.value }; set("veiculos", l); }} /></div>
                  <div className="field"><label>Modelo / cor</label><input value={v.modelo ?? ""} onChange={(e) => { const l = [...dados.veiculos]; l[i] = { ...l[i], modelo: e.target.value }; set("veiculos", l); }} /></div>
                  <button type="button" className="btn btn-outline full" onClick={() => set("veiculos", dados.veiculos.filter((_, x) => x !== i))}><Trash2 size={16} /> Remover</button>
                </div>
              ))}
              <div className="dz-acoes-mais">
                <button type="button" className="btn btn-outline" onClick={() => set("envolvidos", [...dados.envolvidos, {}])}><Plus size={16} /> Envolvido</button>
                <button type="button" className="btn btn-outline" onClick={() => set("veiculos", [...dados.veiculos, {}])}><Plus size={16} /> Veículo</button>
              </div>
            </details>
          </>
        )}

        {passo === 4 && (
          <>
            <h2>Provas e envio</h2>
            <label className={`dz-anexar${dados.enviandoAnexo ? " ocupado" : ""}`}>
              <Plus size={22} />
              <span><b>Anexar print, foto, vídeo ou áudio</b><small>Opcional. Removemos a localização das fotos.</small></span>
              <input type="file" multiple disabled={dados.enviandoAnexo} onChange={(e) => { onSelecionarArquivos(e.target.files); e.target.value = ""; }} />
            </label>
            {dados.enviandoAnexo && <p className="dz-dica">Enviando…</p>}
            {dados.anexos.length > 0 && (
              <ul className="dz-anexos">
                {dados.anexos.map((a, i) => (
                  <li key={a.url}><Paperclip size={14} /> {a.nome} <small>({a.tamanho})</small>
                    <button type="button" onClick={() => set("anexos", dados.anexos.filter((_, x) => x !== i))}>remover</button></li>
                ))}
              </ul>
            )}
            <div className="dz-revisao">
              <div><small>Tipo</small><b>{dados.natureza}</b></div>
              <div><small>Quando</small><b>{dados.quando || "Não informado"}</b></div>
              <div><small>Local</small><b>{[dados.endereco, dados.bairro, dados.municipio].filter(Boolean).join(", ") || "Não informado"}</b></div>
              <div className="dz-rev-relato"><small>Relato</small><p>{dados.relato}</p></div>
            </div>
            <p className="dz-dica">Ao enviar, você recebe o <b>protocolo</b> para acompanhar a denúncia. Guarde em local seguro.</p>
            <Captcha ref={captchaRef} onChange={setCaptchaValido} className="field" />
          </>
        )}

        {erro && <p className="dz-erro" role="alert">{erro}</p>}
      </div>

      <div className="dz-rodape">
        {passo > 1 ? <button type="button" className="btn btn-outline" onClick={() => irPara(passo - 1)} disabled={enviando}>Voltar</button> : <span />}
        {passo < ETAPAS.length
          ? <button type="button" className="btn btn-red" onClick={proximo} disabled={dados.enviandoAnexo}>Continuar</button>
          : <button type="button" className="btn btn-red" onClick={enviar} disabled={enviando || dados.enviandoAnexo || !captchaValido}>{enviando ? "Enviando…" : "Enviar denúncia"}</button>}
      </div>
    </div>
  );
}

"use client";

// /admin → Configuração do site (doc único dados/{tenant}/configuracoes/geral), em ABAS (dono, 02/12/2026: "uma aba para cada
// seção — fica melhor que ficar rolando a tela"): identidade, cores, página inicial (FUNDO do topo: imagem, cor ou degradê),
// PÁGINAS (uma sub-aba por página fixa: textos em PT · EN · ES e o fundo do cabeçalho — lib/paginasFixas.ts), acessibilidade,
// assistente e menu. Um só "Salvar" grava tudo; o site muda ao vivo (AoVivoProvider).
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Save } from "lucide-react";
import { getDocOnce, salvarAlteracao } from "@/lib/firebase/gen";
import { registrarAuditoria } from "@/lib/admin/sessao";
import { CAMPOS_ACOLHIMENTO, CAMPOS_CONFIGURACAO, CAMPOS_TOPO, MENU_SITE, PERMISSOES, type Campo } from "@/lib/admin/portal181";
import { CampoForm, CampoFundo, validar, valoresIniciais } from "./Campos";
import { renovarSite } from "@/app/admin/acoes";
import { Protegido, useAdmin, useTituloAdmin } from "./AdminShell";
import { Bandeira } from "@/components/public/Idioma";
import { fundoDaHome, PAGINAS_FIXAS, type PaginaFixa, type TextosCabecalho } from "@/lib/paginasFixas";
import { imagemSecao, type Secao } from "@/components/public/CabecalhoPagina";
import { IDIOMAS, traduzir, type ChaveTexto, type Idioma } from "@/lib/i18n";
import type { Fundo } from "@/lib/admin/tipos";
import { ITENS_MENU, ordemDoMenu, PAGINAS_PRIMEIRA } from "@/lib/menuOrdem";
import { lerTodos } from "@/lib/admin/banco";

const TODOS = [...CAMPOS_CONFIGURACAO, ...CAMPOS_TOPO, ...CAMPOS_ACOLHIMENTO, ...MENU_SITE];
const so = (nomes: string[]) => TODOS.filter((c) => nomes.includes(c.nome));
const IDENTIDADE = ["nomeOrgao", "telefone", "email", "endereco", "textoRodape", "logoUrl", "logoBrancoUrl"];
const CORES = ["corSecundaria", "corDestaque", "corPrimaria", "tema", "temaBotao", "corTextoEscuro"];
const ACESSO = ["acessibilidade", "vlibras", "avisoEmergencia", "sairRapidoUrl", "canaisApoio", "termosSensiveis"];
const ASSISTENTE = ["assistenteNome", "assistenteAcenando", "assistentePensando", "assistenteComemorando", "assistenteAcolhedor"];

type Aba = { id: string; nome: string; texto?: string; campos?: Campo[]; checks?: boolean };
const ABAS: Aba[] = [
  { id: "identidade", nome: "Identidade e contato", campos: so(IDENTIDADE) },
  { id: "cores", nome: "Cores e tema", campos: so(CORES) },
  { id: "inicio", nome: "Página inicial", texto: "O topo da página inicial: textos em português, inglês e espanhol (em branco = o texto padrão) e o fundo — imagem, cor sólida ou degradê.", campos: CAMPOS_TOPO },
  { id: "paginas", nome: "Páginas", texto: "O cabeçalho de cada página do site: textos em português, inglês e espanhol (em branco = o texto padrão) e o fundo." },
  { id: "acesso", nome: "Acessibilidade e segurança", texto: "Barra de acessibilidade, aviso de emergência, “Sair rápido” e a confirmação acolhedora dos temas sensíveis.", campos: so(ACESSO) },
  { id: "assistente", nome: "Assistente do chat", texto: "O personagem do chat (nome e as poses).", campos: so(ASSISTENTE) },
  { id: "menu", nome: "Menu do site", texto: "Desmarque para esconder do menu (e da página inicial) o que este órgão não usa.", campos: MENU_SITE, checks: true },
];
const CAMPOS_TEXTO: { id: keyof TextosCabecalho; rotulo: string }[] = [
  { id: "chamada", rotulo: "Chamada (texto pequeno acima do título)" }, { id: "titulo", rotulo: "Título" }, { id: "resumo", rotulo: "Resumo (abaixo do título)" },
];
/** o texto padrão daquela página no idioma (o que aparece quando o campo fica em branco) */
const padraoDe = (secao: string, campo: keyof TextosCabecalho, idioma: Idioma) => {
  // página inicial: os textos do topo do layout Clássico (cada layout tem os seus; o escrito aqui vale em todos)
  if (secao === "inicio") return campo === "chamada" ? traduzir(idioma, "home.selo")
    : campo === "titulo" ? `${traduzir(idioma, "home.viuSabe")} *${traduzir(idioma, "home.denuncie")}*` : traduzir(idioma, "home.texto");
  const k = `pag.${secao}.${campo}` as ChaveTexto;
  const t = traduzir(idioma, k);
  return t === k ? "" : t;
};

function EditorPaginaFixa({ secao, valor, mudar, semFundo }: { secao: string; valor: PaginaFixa; mudar: (v: PaginaFixa) => void; semFundo?: boolean }) {
  const [idioma, setIdioma] = useState<Idioma>("pt");
  const info = PAGINAS_FIXAS.find((p) => p.id === secao) ?? { id: secao, nome: secao };
  const campos = CAMPOS_TEXTO.filter((c) => c.id !== "titulo" || info.titulo !== false);
  const setTexto = (campo: keyof TextosCabecalho, t: string) => mudar({ ...valor, [idioma]: { ...valor[idioma], [campo]: t } });
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div>
        <div className="adm-abas sub" role="tablist" aria-label="Idioma dos textos">
          {IDIOMAS.map((i) => (
            <button key={i.id} type="button" role="tab" aria-selected={idioma === i.id} onClick={() => setIdioma(i.id)}>
              <Bandeira idioma={i.id} /> {i.nome}
            </button>
          ))}
        </div>
        <div className="grade-form" style={{ marginTop: 12 }}>
          {campos.map((c) => (
            <div key={c.id} className={`campo${c.id === "resumo" ? " dois" : ""}`}>
              <label>{c.rotulo}</label>
              <input type="text" value={valor[idioma]?.[c.id] || ""} placeholder={padraoDe(secao, c.id, idioma) || "(padrão)"} onChange={(e) => setTexto(c.id, e.target.value)} />
            </div>
          ))}
        </div>
        <p className="texto-mut" style={{ marginTop: 6 }}>Em branco = o texto padrão (o que aparece em cinza).{info.titulo === false ? " O título vem do próprio conteúdo (nome do baralho ou da página)." : ""}
          {secao === "inicio" ? " No título, o trecho entre *asteriscos* sai em vermelho; vale em todos os layouts." : ""}</p>
      </div>
      {!semFundo && <CampoFundo rotulo="Fundo do cabeçalho" valor={valor.fundo ?? { tipo: "padrao" }} mudar={(f: Fundo) => mudar({ ...valor, fundo: f })}
        padraoUrl={imagemSecao(secao as Secao)} dica={secao === "paginas" ? "Vale para as páginas que não escolheram um fundo próprio no cadastro delas." : undefined} />}
    </div>
  );
}

// ORDEM DO MENU (02/12/2026): subir/descer cada item; o que está desmarcado aparece como "escondido" (não vai ao site)
const LIGADO: Record<string, (v: Record<string, any>) => boolean> = {
  inicio: (v) => v.menuInicio !== false, procurados: (v) => v.menuProcurados !== false, desaparecidos: (v) => v.menuDesaparecidos !== false,
  baralhos: (v) => v.menuBaralhos !== false, recompensas: (v) => v.menuRecompensas !== false, noticias: (v) => v.menuNoticias !== false,
  institucional: (v) => v.menuSobre !== false || v.menuPaginas !== false,
};
/** "Primeira página do site": a página inicial do layout, uma página fixa ou uma página dinâmica publicada. */
function PrimeiraPagina({ valor, mudar }: { valor: string; mudar: (v: string) => void }) {
  const [dinamicas, setDinamicas] = useState<{ caminho: string; nome: string }[]>([]);
  useEffect(() => {
    lerTodos("paginas").then((l) => setDinamicas(l.filter((p) => p.status === "Publicado" && p.slug)
      .map((p) => ({ caminho: `/paginas/${p.slug}`, nome: `Página: ${p.titulo || p.slug}` })).sort((a, b) => a.nome.localeCompare(b.nome)))).catch(() => {});
  }, []);
  const conhecida = [...PAGINAS_PRIMEIRA, ...dinamicas].some((p) => p.caminho === valor);
  return (
    <div style={{ marginTop: 22, maxWidth: 560 }}>
      <h3 style={{ margin: "0 0 4px" }}>Página de abertura do site</h3>
      <p className="texto-mut" style={{ margin: "0 0 10px" }}>A página que abre quando alguém entra no endereço do site. A prévia dos layouts (Modelos e fontes) continua mostrando a página inicial do layout.</p>
      <div className="campo">
        <select value={valor} onChange={(e) => mudar(e.target.value)} aria-label="Página de abertura do site">
          {PAGINAS_PRIMEIRA.map((p) => <option key={p.caminho || "inicio"} value={p.caminho}>{p.nome}</option>)}
          {dinamicas.length > 0 && <optgroup label="Páginas criadas em Páginas">{dinamicas.map((p) => <option key={p.caminho} value={p.caminho}>{p.nome}</option>)}</optgroup>}
          {!conhecida && valor && <option value={valor}>{valor} (página não encontrada)</option>}
        </select>
      </div>
      <p className="texto-mut" style={{ marginTop: 6 }}>
        Campanhas (ex.: Carnaval): marque “Campanha” no cadastro da página, com o período — enquanto estiver no período ela abre o site;
        quando acaba, volta sozinho para esta página de abertura.
      </p>
    </div>
  );
}

function OrdemMenu({ ordem, mudar, valores }: { ordem: string[]; mudar: (o: string[]) => void; valores: Record<string, any> }) {
  const mover = (i: number, d: number) => { const o = [...ordem]; const j = i + d; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; mudar(o); };
  return (
    <div style={{ marginTop: 22 }}>
      <h3 style={{ margin: "0 0 4px" }}>Ordem no menu</h3>
      <p className="texto-mut" style={{ margin: "0 0 10px" }}>Use as setas para mudar a posição. O botão “Denunciar” fica sempre no fim, em destaque.</p>
      <ol className="adm-ordem">
        {ordem.map((id, i) => {
          const nome = ITENS_MENU.find((x) => x.id === id)?.nome ?? id;
          const ligado = LIGADO[id]?.(valores) ?? true;
          return (
            <li key={id} className={ligado ? "" : "desligado"}>
              <span className="adm-ordem-n">{i + 1}</span>
              <span className="adm-ordem-nome">{nome}{!ligado && <small> · escondido</small>}</span>
              <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir ${nome}`}><ArrowUp size={16} /></button>
              <button type="button" onClick={() => mover(i, 1)} disabled={i === ordem.length - 1} aria-label={`Descer ${nome}`}><ArrowDown size={16} /></button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Formulario() {
  const { sessao, avisar } = useAdmin();
  const [original, setOriginal] = useState<Record<string, any> | null | undefined>(undefined);
  const [v, setV] = useState<Record<string, any>>({});
  const [paginas, setPaginas] = useState<Record<string, PaginaFixa>>({});
  const [ordem, setOrdem] = useState<string[]>(ordemDoMenu());
  const [primeira, setPrimeira] = useState("");
  const [aba, setAba] = useState("identidade");
  const [pagina, setPagina] = useState(PAGINAS_FIXAS[0].id);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const carregar = (doc: Record<string, any> | null) => {
      setOriginal(doc);
      // quem já tinha só a "Imagem de fundo" antiga continua com ela no campo novo
      setV(valoresIniciais(TODOS, doc ? { ...doc, fundoTopo: fundoDaHome(doc) } : null));
      setPaginas(doc?.paginasFixas && typeof doc.paginasFixas === "object" ? doc.paginasFixas : {});
      setOrdem(ordemDoMenu(doc?.ordemMenu));
      setPrimeira(String(doc?.paginaInicial ?? ""));
    };
    getDocOnce("configuracoes", "geral").then(carregar).catch(() => carregar(null));
  }, []);

  const mudar = (nome: string) => (x: any) => setV((o) => ({ ...o, [nome]: x }));
  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    const dados = validar(TODOS, v);
    if (typeof dados === "string") return setErro(dados);
    // páginas: confere os fundos e guarda só o que foi preenchido
    const paginasFixas: Record<string, PaginaFixa> = {};
    for (const p of [...PAGINAS_FIXAS, { id: "inicio", nome: "Página inicial" }]) {
      const cfg = paginas[p.id] || {};
      const f = validar([{ nome: "fundo", rotulo: `Páginas → ${p.nome}: fundo`, tipo: "fundo" }], { fundo: cfg.fundo ?? { tipo: "padrao" } });
      if (typeof f === "string") { setAba("paginas"); setPagina(p.id); return setErro(f); }
      const limpo: PaginaFixa = p.id === "inicio" ? {} : { fundo: f.fundo }; // o fundo da página inicial é o fundoTopo
      for (const i of IDIOMAS) {
        const t = Object.fromEntries(Object.entries(cfg[i.id] || {}).map(([k, x]) => [k, String(x ?? "").trim()]).filter(([, x]) => x));
        if (Object.keys(t).length) limpo[i.id] = t;
      }
      paginasFixas[p.id] = limpo;
    }
    const tudo = { ...dados, paginasFixas, ordemMenu: ordem, paginaInicial: primeira };
    setSalvando(true);
    try {
      await salvarAlteracao("configuracoes", "geral", tudo);
      registrarAuditoria(sessao, { colecao: "configuracoes", id_registro: "geral", acao: "alteracao", descricao: "Configuração do site alterada no /admin", dados_anteriores: original, dados_novos: tudo });
      setOriginal({ ...(original ?? {}), ...tudo });
      avisar("Configuração salva. O site já mostra as mudanças.");
      renovarSite().catch(() => {});
    } catch {
      setErro("Não foi possível salvar. Confira a conexão e tente de novo.");
    } finally {
      setSalvando(false);
    }
  };

  if (original === undefined) return <div className="card adm-vazio">Carregando...</div>;
  const atual = ABAS.find((a) => a.id === aba)!;
  const infoPagina = PAGINAS_FIXAS.find((p) => p.id === pagina)!;
  return (
    <form className="adm-form" onSubmit={salvar} style={{ display: "grid", gap: 18 }}>
      <div className="adm-abas" role="tablist" aria-label="Seções da configuração">
        {ABAS.map((a) => <button key={a.id} type="button" role="tab" aria-selected={aba === a.id} onClick={() => setAba(a.id)}>{a.nome}</button>)}
      </div>
      <div className="card" role="tabpanel">
        <div className="adm-titulo-form"><h2>{atual.nome}{aba === "paginas" ? ` — ${infoPagina.nome}` : ""}</h2></div>
        {atual.texto && <p className="texto-mut" style={{ marginTop: -8 }}>{atual.texto}</p>}
        {aba === "paginas" ? (
          <>
            <div className="adm-abas sub" role="tablist" aria-label="Página" style={{ marginBottom: 16 }}>
              {PAGINAS_FIXAS.map((p) => <button key={p.id} type="button" role="tab" aria-selected={pagina === p.id} onClick={() => setPagina(p.id)}>{p.nome}</button>)}
            </div>
            <EditorPaginaFixa key={pagina} secao={pagina} valor={paginas[pagina] || {}} mudar={(x) => setPaginas((o) => ({ ...o, [pagina]: x }))} />
          </>
        ) : (
          <>
          {/* Página inicial: os textos do topo (PT · EN · ES), como nas páginas, além do fundo */}
          {aba === "inicio" && (
            <div style={{ marginBottom: 18 }}>
              <EditorPaginaFixa key="inicio" secao="inicio" semFundo valor={paginas.inicio || {}} mudar={(x) => setPaginas((o) => ({ ...o, inicio: x }))} />
            </div>
          )}
          <div className={atual.checks ? "adm-checks" : "grade-form"}>
            {(atual.campos || []).map((c) => <CampoForm key={c.nome} campo={c as any} valor={v[c.nome]} mudar={mudar(c.nome)} />)}
          </div>
          {aba === "menu" && <PrimeiraPagina valor={primeira} mudar={setPrimeira} />}
          {aba === "menu" && <OrdemMenu ordem={ordem} mudar={setOrdem} valores={v} />}
          </>
        )}
      </div>
      {erro && <div className="chat-erro" role="alert">{erro}</div>}
      <div className="acoes-form" style={{ marginTop: 0 }}>
        <button type="submit" className="btn btn-primary" disabled={salvando}><Save size={16} /> {salvando ? "Salvando..." : "Salvar configuração"}</button>
        <span className="texto-mut">Um só botão salva todas as abas.</span>
      </div>
    </form>
  );
}

export default function Configuracao() {
  useTituloAdmin("Configuração do site");
  return <Protegido permissao={PERMISSOES.configuracao}><Formulario /></Protegido>;
}

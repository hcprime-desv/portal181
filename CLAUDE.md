# Portal 181 — Disque Denúncia (site + /admin)

Site público do Disque Denúncia (Next.js 15, App Router, React 19), **genérico**
para qualquer estado/órgão: nome, cores, logo, banner, tema, menu, baralhos e
categorias vêm do banco (nunca "Bahia"/"SSP-BA" no código). Inspirado em
https://disquedenuncia.ssp.ba.gov.br/.

**O site tem o próprio painel em `/admin`** (decisão do dono, 06/11/2026: todo
site é gerenciado pelo admsite360 ou pelo `/admin` dele mesmo). O antigo painel
web `apps/portal181` (copiado do DD360) foi APAGADO; as telas dele viraram o
`/admin`. O DD360 (`apps/dd360`) continua sendo o operacional das denúncias
(apuração, chat, natureza) e lê as mesmas coleções.

## Layout = o do site padrão (p2pcorp)
- `app/globals.css` = CSS do `sites/p2pcorp` COPIADO (que é o do site ViaMob360)
  + "Complemento Portal 181" no fim (procurados, baralho, denúncia em etapas,
  acompanhamento, busca, avisos) + o CSS do `/admin`. Mesmas classes do padrão:
  topbar/nav/links/nav-actions, hero/hero-numeros/chips, faixa-cards/cards8,
  section/section-head, flow/step, cta, pagina-cab/pagina-corpo, footer-grid.
  Mudou o visual comum lá → copiar para cá. Sem Tailwind.
- Moldura: `components/public/{Header,Footer,AoVivo,Tema,CabecalhoPagina,Cartoes}`.
  `AoVivoProvider` = configuração AO VIVO (o `/admin` salva, o site muda sem
  recarregar) e o wrapper `.tema` com as cores (`corSecundaria`→`--cor`/azul,
  `corDestaque`→`--destaque`/verde, `corPrimaria`→`--escura`/navy).
- Tema claro/escuro igual ao p2pcorp (`tema`: automatico|claro|escuro,
  `temaBotao`; script do `<head>` em `lib/tema.ts`, sem piscar).
- Menu (Header): Início, Procurados, Desaparecidos, Baralhos▾ (os ativos),
  Recompensas, Notícias, Institucional▾ (Sobre + páginas com "Exibir em: Menu";
  o mesmo `submenu` vira subtítulo). Cada item liga/desliga em Configuração →
  "Itens do menu". Botão vermelho "Denunciar" (`menuDenuncie`).
- Logos: `public/images/logo-portal181.png`, `-branco.png` (tema escuro e
  rodapé), `simbolo-portal181.png` (favicon) — `python scripts/gerar-marca.py
  portal181` (na raiz do core360) regera direto aqui. Logo da Configuração tem
  prioridade. Banner padrão: `public/images/hero-bg.jpg`.

## /admin
- Rotas: `/admin` (Painel: audiência), `/admin/relatorios`, `/admin/configuracao`,
  `/admin/carga` e `/admin/<cadastro>` (noticias, procurados, desaparecidos,
  recompensas, resultados, avisos, baralhos, cartas, paginas, usuarios, grupos).
- Cadastro novo = uma entrada em `lib/admin/cadastros.ts` (campos, colunas,
  `preparar`) + item em `MENU_ADMIN` (`components/admin/AdminShell.tsx`). O
  componente genérico `components/admin/Cadastro.tsx` faz lista ao vivo, busca,
  formulário (`Campos.tsx`: texto, data dd/mm/aaaa, select fixo ou de coleção,
  imagem com upload no Storage, markdown com pré-visualização, cor, lista,
  senha, permissões) e exclusão.
- Login (`lib/admin/sessao.ts`) = os MESMOS usuários do core360:
  `dados/{tenant}/usuarios` (e-mail ou login), senha PBKDF2 conferida pelo
  `lib/compartilhado/senhas` (cópia do @hc/nucleo), `nivel` "99"/perfil administrador vê tudo,
  os demais o que o grupo (`grupo.permissions`) libera. Chaves de permissão =
  as do antigo painel (`menu.portal181.*`, `menu.configuracoes.login`,
  `menu.grupo`) — os grupos já gravados valem. Sessão no localStorage
  (`admin-portal181`, 12 h), revalidada ao abrir (desativado sai na hora).
  Administrador: `adm.portal181` / 123456 (provisória).
- Grava com id sequencial (`salvarNovo` → mesmo contador `incrementKey` dos
  painéis) e deixa a trilha em `logs_auditoria` (formato dos painéis,
  `origem: "painel_web"`, `modulo: "portal181"`, sem senha/hash).
- Depois de salvar, `app/admin/acoes.ts#renovarSite` (Server Action) renova o
  HTML guardado das páginas públicas (ISR de 5 min). A rota
  `app/api/revalidate` fica só para quem está fora (exige `REVALIDATE_SECRET`).
- Carga de dados de teste (`/admin/carga`): exemplo de tudo marcado
  `_cargaTeste: true`; "Apagar dados de teste" tira só esses.
- Segurança: como em todos os painéis do ecossistema (sem Firebase Auth), a
  checagem é no navegador e o Firestore aceita escrita em `dados/{tenant}/**`
  (ver `firestore.rules`). Não é proteção contra quem chama o Firestore direto.

## Dados
- Firestore `omnichannel-b4696`, tudo em `dados/{tenant}/<colecao>` — tenant =
  `NEXT_PUBLIC_PORTAL181_PATH` (.env.local, hoje `PORTAL181`, case-sensitive).
  Sempre pelos helpers de `lib/firebase/gen.ts` (nunca `collection(db, ...)`).
- Coleções: noticias, procurados, desaparecidos, recompensas, resultados,
  avisos, baralhos, baralhoCartas, paginas, configuracoes/geral, natureza
  (do DD360), denuncias, chats/messages, audienciaSessoes/audienciaContadores,
  usuarios, grupo, logs_auditoria.
- "Ativo (visível no site)" = `ativo !== false` (cadastro antigo sem o campo
  aparece). Notícias: `data` texto dd/mm/aaaa, ordenada pela data de verdade.
- `lib/data.ts`: par `listarX` (servidor, SSR/SEO, ISR 5 min) / `subscribeX`
  (navegador, onSnapshot). Toda função cai num exemplo ilustrativo se a
  leitura falhar (o site nunca abre em branco) — não remover esse padrão.

## Denúncia, chat e audiência (não mudou)
- Denúncia anônima no mesmo formato da apuração do DD360
  (`status_denuncia`...), protocolo `181-AAAA-NNNNNNNN` + código de segurança,
  anexos no Storage, Firebase Auth anônimo só como sessão. Status "bonito" do
  `/acompanhar` é derivado (`lib/statusDenuncia.ts`).
- Chat do site (`components/chat`) → central do OmniChannel (atendido no DD360).
- Audiência: só contagens agregadas (`lib/audiencia.ts`), lidas no Painel.

## Publicação
Repositório próprio: https://github.com/hcprime-desv/portal181.git (main) → Render. Na raiz do
core360: `bash scripts/publicar-site.sh portal181 https://github.com/hcprime-desv/portal181.git "msg" --enviar`.
Sem dependência de `@hc/*`: `lib/compartilhado/senhas.ts` é cópia do `@hc/nucleo` (não editar aqui).
Render: `NEXT_PUBLIC_PORTAL181_PATH=PORTAL181` + `NEXT_PUBLIC_FIREBASE_*` nas variáveis do serviço.

## Build
- Na raiz: `pnpm --filter portal181 dev` / `build`, ou `pnpm dev`/`pnpm build`
  dentro da pasta. Servidor: `next start` (ou `.next/standalone`; no Windows o
  standalone avisa EPERM de symlink — build ok).
- Tipos: `pnpm typecheck` (tsconfig.typecheck.json, @types/react 19 do site).
  O `next build` NÃO checa tipos (`typescript.ignoreBuildErrors`): pelo
  tsconfig.json, next/lucide-react resolvem `react` para o @types/react 18
  içado dos painéis e acusam erro falso (o p2pcorp tem o mesmo problema).

## Central de denúncias em /central (dono, 30/11/2026 — substitui o painel embutido de 26/11)
`portal181.com.br/central` = página DO SITE (topo e rodapé do Portal) no layout da central do PetGo360 (modelo 6), com
"cara de site": login em cartão (usuários do DD360 — Firebase Auth + `usuarios` ativo, validade e permissão
`menu.disquedenuncia.central` ou nível 99; `lib/central/sessao.ts`) e UM topo só (dono, 30/11/2026): o do site (mesmas classes — logo,
menu, dia/noite, pesquisa = busca da fila, atendente + Sair; ☰ no celular) com **Denúncias · Indicadores · Relatórios**; o topo do site
sai em /central (`ForaDaCentral` no layout)
(`components/central/*`; estilos `estilo.ts` = os do PetGo em azul). Mesmas coleções da Central DD no banco do DD360
(`lib/central/dados.ts`): fila = `chats` ativos + `denuncias` (mesmo id); ABRIR um atendimento da fila ASSUME (como no painel — sem
botão Assumir); conversa ao vivo (`messages` + `srvComando` sendMsg, como o painel); "Registrar denúncia" (natureza do DD360 com os
campos dela, local, relato da conversa, envolvidos, anexos → `denuncias` + `anexos`, protocolo ao cidadão, atendimento encerrado);
"Enviar por e-mail" (órgãos de `lotacao` com e-mail + outro → `envios_denuncia` → PDF pelo back-end cerbero360, no lugar da difusão);
Concluir; Arquivar (trote/repetida). SEM Transferir. DASHBOARD (dono, 30/11/2026 — no molde do Dashboard do DD360; `components/central/
Dashboard.tsx`): período + CSV, KPIs em DEGRADÊ com o PULSO (`CartaoKpiDash` do kit — `components/admin/Graficos.tsx`), cartões por situação
(14 dias), roscas/pizzas de prazo (72 h para encaminhar), tramitação e resolutividade, Top 10 naturezas e municípios, por dia, canal e
hora. Indicadores (período, por dia, natureza, município, canal, situação) e Relatórios
(filtros, Excel/CSV, imprimir). Chat flutuante e aviso em janela NÃO aparecem em /central (`ForaDaCentral`). Link direto `/central?caso=<protocolo>`. Telas em
`documentacao/imagens/40..48-central-*.png` (dados FICTÍCIOS: atendimento de teste criado e apagado para a captura); manual = capítulo
da Central em `documentacao/manuais/manual-extra.js` (o `scripts/manual-do-site.js` junta no fim); apresentação `fonte/portal181.js`
(seção Central de denúncias) e banner `banners.js portal181`. O build do painel em `public/central` e o `scripts/central-portal181.py` SAÍRAM (o modo
Portal do DD360 — `apps/dd360/shared/modoPortal.ts` — ficou no painel, sem uso).

## Denúncias = banco do DD360 (dono, 26/11/2026)
TODA denúncia (formulário do site, WhatsApp, chat do site, Central) grava no banco do DD360 — `NEXT_PUBLIC_DENUNCIA_PATH`
(ex.: `dados/DD360`; sem ela vale o `NEXT_PUBLIC_CHAT_PATH`) → `BASE_DENUNCIA` / `noDD` em `lib/firebase/gen.ts`. No banco do site
(`NEXT_PUBLIC_SITE_PATH`) fica SÓ o conteúdo do portal. Naturezas também vêm do DD360. O formulário grava no formato da Central
(`dados.natureza`, `local`, `relato`...) com `atendimento_pendente: true` e `chave_origem` (id do navegador): o back-end cerbero360
(dd360 `formularioSite.ts`) abre o ATENDIMENTO na fila da Central (mesmo número, relato e anexos na conversa — como o chat do site)
e troca a chave pelo código cifrado (`id_denunciante`). O `/acompanhar` lê e complementa a denúncia no DD360.

## Modelos e fontes — white-label (dono, 01/12/2026)
`/admin → Modelos e fontes` (`app/admin/modelos`, `components/admin/ModelosSite.tsx` — cópia do kit, ver o CLAUDE.md da raiz):
cada órgão escolhe, sem build:
1. o **LAYOUT DO SITE** (`lib/layoutsHome.ts`, campo `layoutHome`) — vale em TODAS as páginas públicas, menos /admin e /central
   (dono: "não pode ser só a página inicial"). A MOLDURA (`components/public/Moldura.tsx`, usada pelo `app/(public)/layout.tsx`):
   Clássico, Institucional, Impacto e Compacto = topo padrão (Header); Menu lateral, Tela dividida, Mosaico e Jornal = navegação
   própria (barra lateral com os grupos abertos, painel fixo com a chamada, topo em pílulas, cabeçalho de jornal). A PÁGINA
   INICIAL de cada um: Clássico = `app/(public)/page.tsx`; Institucional/Impacto/Compacto = `components/home/LayoutsHome.tsx`;
   os 4 de moldura = `components/home/LayoutsTela.tsx`. Estilos `app/modelos.css` (ml-* moldura, hm-* página inicial). Imagens
   `public/modelos/layouts/<id>.jpg` (capturas em `documentacao/modelos-site/`);
2. o **VISUAL** (modelos do Builder360, `lib/modelosSite.ts` + `public/modelos/visuais`);
3. as **FONTES**.
Prévia: `/?layout=&visual=&fonte=` — fica guardada NA ABA (sessionStorage) enquanto se navega, com o aviso "Sair da prévia"
(`?previa=sair`). A página inicial é dinâmica (lê `searchParams`). Não editar `lib/modelosSite.ts`,
`components/admin/ModelosSite.tsx` nem `public/modelos/visuais` aqui: `python scripts/copiar-modelos-site.py portal181` regrava.
Modelos CARREGADOS sem build: o catálogo juntado (padrão + geral da P2P Corp + os deste site, coleção `modelos_site`) vem de
`lib/modelosExtras.ts` (servidor) e da rota `app/api/modelos` (para o /admin, o @font-face e os arquivos das fontes); "Carregar
visual ou fonte" no /admin (`components/admin/FormModeloSite.tsx`). O `app/layout.tsx` aplica visual/fontes pelo
`scriptPreviaSite(...)` (escreve os <link>/<style> no <head>). Esses arquivos também são cópias do kit (copiar-modelos-site.py).

## Acolhimento de quem denuncia + layout "Denúncia guiada" (dono, 02/12/2026 — proposta de modernização do DD Bahia)
Referência: `documentacao/modelos-site/Sugestao_Layout_Website_Disque_Denuncia_181.pdf` (versão WHITE-LABEL: nada da Bahia no código;
o mascote DDzinho é da marca deles — aqui o ASSISTENTE é configurável). Regras e padrões em `lib/acolhimento.ts`; Configuração →
"Acessibilidade, segurança e assistente" (`CAMPOS_ACOLHIMENTO`). Vale em TODOS os layouts:
- `components/public/BarraAcessibilidade.tsx`: Ir para o conteúdo, A+/A−, alto contraste (`html[data-contraste=alto]`), Libras (VLibras do
  gov.br carregado no clique) e o AVISO FIXO de emergência (`avisoEmergencia`; números de 3 dígitos viram tel:).
- `components/public/SairRapido.tsx`: apaga o rascunho e troca a página pela neutra (`sairRapidoUrl`) sem deixar voltar.
- FORMULÁRIO em 4 etapas (`components/denuncia/DenunciaWizard.tsx`; `ETAPAS` em types/wizard.ts): tipo (busca + GRUPOS = `classe` das
  naturezas do DD360 — `listarNaturezasSite`/`gruposDeNaturezas` em lib/data.ts), onde e quando, o que aconteceu (relato até 4.000, as
  perguntas `fields` da natureza → `dados`, envolvidos/veículos), provas e envio; barra de progresso, Sair rápido, RASCUNHO na aba
  (`CHAVE_RASCUNHO`), FOTOS SEM METADADOS (`semMetadados`: redesenha no canvas). `/denuncie?natureza=` abre na etapa 2.
- CONFIRMAÇÃO (`ConfirmacaoDenuncia.tsx`): protocolo com Copiar e "guarde em local seguro"; TEMA SENSÍVEL (`ehTemaSensivel`: palavras de
  `termosSensiveis` na natureza/classe) = sem comemoração, assistente acolhedor, CANAIS DE APOIO (`canaisApoio`) e Sair rápido. O protocolo
  já tem os 3 dígitos sorteados — não há "código secreto" separado. Prévia SÓ EM DEV: `/denuncie?previa=confirmacao|sensivel`.
- ASSISTENTE = o chat do site (`ChatWidget`): nome e imagens do personagem (`assistente(c)`; padrão = coruja GENÉRICA gerada por IA com
  o selo, `public/images/assistente/*.jpg`), Sair rápido, abre pelos botões "Converse com o assistente" (`abrirAssistente`). O fluxo da
  conversa é o chatbot do DD360 (back-end cerbero360) — falta o bloco que sugere o tipo de crime pelo texto livre.
- LAYOUT "Denúncia guiada" (9º, `components/home/LayoutGuiada.tsx` + `BuscaCrime.tsx`, estilos gd-* em app/modelos.css): busca "O que você
  quer denunciar?", assistente, 3 passos, grupos, Outros crimes, Acompanhe (→ /acompanhar?protocolo=), baralhos/desaparecidos.
Capturas em `documentacao/modelos-site/` (layout-guiada-*, denuncia-*).

## IDIOMAS — português, inglês e espanhol (dono, 02/12/2026: "muito turista que não consegue entender")
Parte PÚBLICA em PT · EN · ES (o `/admin` e a `/central` ficam em português). Seletor = só as BANDEIRAS (SVG, `Bandeira` em
`components/public/Idioma.tsx`; o emoji de bandeira não aparece no Windows) na barra de acessibilidade, também no celular. Idioma no
cookie `idioma-site` (o servidor já desenha no idioma — `lib/i18nServidor.ts`: `idiomaAtual()`, `tradutor()`); 1ª visita = idioma do
navegador (Accept-Language). Dicionário único `lib/i18n.ts` (`traduzir`, chaves tipadas); no navegador `useIdioma()`. Texto novo na
parte pública = chave no dicionário nas 3 línguas, nunca português solto. Números de emergência no texto como `{190}` →
`components/public/ComLigacoes.tsx` faz o link. TIPOS DE CRIME: `nome_en/nome_es`, `classe_en/classe_es` na `natureza` do DD360
(`node scripts/traduzir-naturezas.js <chave> dados/DD360 --aplicar`, traduções em `scripts/dados/naturezas-dd360-traducoes.json`); a
denúncia continua gravando o nome e o "quando" em PORTUGUÊS (a Central lê). Conteúdo do banco (notícias, avisos, procurados) e as
perguntas novas sem tradução ficam no idioma em que foram cadastradas.
Traduzidos: moldura e página inicial dos 9 layouts (as 7 de components/home/LayoutsHome|LayoutsTela com `em(idioma)` — texto
local em linha `L("pt", "en", "es")`), rodapé, barra, cabeçalhos das páginas, Como funciona, busca, formulário, confirmação,
acompanhamento, captcha e o botão do chat. Baralhos e páginas avulsas são DINÂMICOS (HTML fixo sairia sempre em português).
Listas (procurados, desaparecidos, recompensas, notícias, busca, baralho — naipes inclusive) também. As 567 PERGUNTAS próprias
dos tipos de crime têm `label_en`/`label_es` em cada campo (`fields`) da natureza do DD360 — o mesmo
`scripts/traduzir-naturezas.js` (seção "perguntas" do JSON; pergunta NOVA cadastrada no DD360 sai em português até entrar lá).
FALTA: o chatbot (bloco de idioma no Chatbot Builder) e um "Traduzir com IA" na tela de Naturezas do DD360.

## CONFIGURAÇÃO DO SITE EM ABAS + FUNDO E CABEÇALHO DAS PÁGINAS (dono, 02/12/2026)
/admin → Configuração do site = ABAS (sem rolar a tela): Identidade e contato · Cores e tema · Página inicial · Páginas · Acessibilidade
e segurança · Assistente do chat · Menu do site — um "Salvar" grava todas. FUNDO (campo tipo "fundo" do KIT do /admin —
`packages/layout/src/sites/admin`: Campos.tsx `CampoFundo` com prévia, tipos.ts `Fundo`/`fundoCss`/`fundoEscuro`): padrão, imagem
(+ crédito), cor sólida ou degradê (2 cores + direção). Página inicial: os TEXTOS do topo (chamada, título com *destaque* em vermelho, resumo — PT · EN · ES, `paginasFixas.inicio`, `textosHome` + `components/home/TituloDestaque.tsx`; valem nos 8 layouts com título, menos o Jornal, que abre com a manchete) e `fundoTopo` (vale nos 9 layouts via `--banner`; quem tinha só
`imagemFundoUrl` continua com ela — `lib/paginasFixas.ts` fundoDaHome/bannerDaHome). Páginas: sub-aba por página fixa (procurados,
desaparecidos, recompensas, notícias, baralhos, denúncia, acompanhar, como funciona, busca e o PADRÃO das páginas dinâmicas) com
chamada/título/resumo em PT · EN · ES (em branco = dicionário) e o fundo do cabeçalho → `paginasFixas.<secao>`; o cabeçalho é
`components/public/CabecalhoSecao.tsx` (ao vivo). Cor/degradê = SEM o véu da foto e letras pela claridade da cor (`fundo-liso
letras-claras|escuras`). Página dinâmica: `chamada`, `resumo` e `fundo` no cadastro dela (vale antes do padrão). LOGO do /admin = o do
SITE (`SITE_ADMIN.marcaAoVivo` = configuracoes/geral logoUrl/logoBrancoUrl); a Central já usa o `LogoTopo` do site.
ORDEM DO MENU (dono, 02/12/2026): aba Menu do site → "Ordem no menu" (setas ↑ ↓) grava `ordemMenu` (ids de `lib/menuOrdem.ts`:
inicio, procurados, desaparecidos, baralhos, recompensas, noticias, institucional); `Header.tsx#montarMenu` segue a ordem (topo e os
layouts com menu próprio). Restrito e o botão Denunciar ficam sempre no fim.
PRIMEIRA PÁGINA DO SITE (dono, 02/12/2026): aba Menu do site → "Primeira página do site" (página inicial do layout, uma página fixa
ou uma dinâmica publicada) grava `paginaInicial` (caminho); `app/(public)/page.tsx` redireciona "/" para ela (`primeiraPagina` em
lib/menuOrdem.ts aceita só caminhos do próprio site, nunca /admin ou /central). Com ?layout=, ?modelo= ou ?previa= não desvia (prévias). CAMPANHAS (dono, 02/12/2026 — são DUAS coisas diferentes): a "Página de abertura" é fixa (sem período); CAMPANHA é marcada
na própria página dinâmica (Páginas → "Campanha" + `campanhaDe`/`campanhaAte`, ms, opcionais): enquanto houver uma no período, ELA
abre o site (a que começou por último); acabou, volta sozinho à abertura (`campanhaAtiva` em lib/menuOrdem.ts). Página dinâmica
despublicada não abre (vale o Início).

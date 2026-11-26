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

## Central de denúncias em /central (dono, 26/11/2026)
`portal181.com.br/central` = a **Central DD do painel DD360** publicada DENTRO do site (o cliente ainda não contratou o DD360,
mas a plataforma dele já está configurada no tenant `DD360`: WhatsApp, chatbot, filas, naturezas, órgãos). Mesmas coleções e
mesma gravação da denúncia; login = usuários do DD360 (sem perguntar a organização — `NEXT_PUBLIC_TENANT=dados/DD360` no build);
menu só com a Central, SEM o botão Transferir e, ao gerar a denúncia, a central escolhe os ÓRGÃOS (cadastro `lotacao` do DD360,
com e-mail — não mexer nos órgãos daqui) ou digita outro e-mail → `envios_denuncia` → o back-end cerbero360 (produto dd360,
`envioEmail.ts`) monta o PDF com o logo dos Parâmetros e envia pelo SMTP dos Parâmetros do DD360 (no lugar da difusão).
- Gerar/atualizar: `python scripts/central-portal181.py` na raiz do core360 (build do apps/dd360 com `NEXT_PUBLIC_MODO_PORTAL=1`
  e basePath `/central` → `public/central`, com o `assets/` enxugado para o que o build usa) → commit → publicar o site.
- `next.config.js`: rewrites `/central/*` → `index.html` da pasta e `/assets/*` → `/central/assets/*` (imagens do painel).
- Menu do site: grupo **Restrito** (Admin = `/admin`, Central = `/central/`, link comum — é outra aplicação).

## Denúncias = banco do DD360 (dono, 26/11/2026)
TODA denúncia (formulário do site, WhatsApp, chat do site, Central) grava no banco do DD360 — `NEXT_PUBLIC_DENUNCIA_PATH`
(ex.: `dados/DD360`; sem ela vale o `NEXT_PUBLIC_CHAT_PATH`) → `BASE_DENUNCIA` / `noDD` em `lib/firebase/gen.ts`. No banco do site
(`NEXT_PUBLIC_SITE_PATH`) fica SÓ o conteúdo do portal. Naturezas também vêm do DD360. O formulário grava no formato da Central
(`dados.natureza`, `local`, `relato`...) com `atendimento_pendente: true` e `chave_origem` (id do navegador): o back-end cerbero360
(dd360 `formularioSite.ts`) abre o ATENDIMENTO na fila da Central (mesmo número, relato e anexos na conversa — como o chat do site)
e troca a chave pelo código cifrado (`id_denunciante`). O `/acompanhar` lê e complementa a denúncia no DD360.

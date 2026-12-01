// CENTRAL DE DENÚNCIAS (dono, 30/11/2026) — seções a mais do manual do site (scripts/manual-do-site.js junta no fim).
// node scripts/manual-do-site.js portal181 && node scripts/gerar-manual.js sites/portal181/documentacao/manuais/site.manual.js
const I = (n) => `imagens/manual-${n}.png`;
module.exports = [
  {
    titulo: "Central de denúncias (/central) — acesso",
    blocos: [
      { p: "Endereço: `/central` (menu **Restrito → Central**). É onde a equipe do Disque Denúncia **atende, registra e envia aos órgãos** as denúncias que chegam pelo **formulário do site, pelo WhatsApp e pelo chat do site** — tudo numa fila só, com o mesmo protocolo. Entram só os usuários da central (os mesmos do DD360), com permissão de Central." },
      { img: [I("40-central-login"), "Login da Central de denúncias"], larga: true },
      { lista: ["O topo é o do site, com **Denúncias · Dashboard · Indicadores · Relatórios**, o dia/noite, a lupa (busca na fila) e o seu nome com **Sair**.", "A sessão vale por 12 horas; usuário desativado ou com o acesso vencido não entra.", "Um caso pode ser aberto por link direto: `/central?caso=<protocolo>`."] },
    ],
  },
  {
    titulo: "Fila e denúncia aberta",
    blocos: [
      { p: "À esquerda, a **fila em cartões** com as abas **Novas, Em análise, Encaminhadas, Concluídas e Arquivadas** e a busca por protocolo, bairro ou palavra. No centro, a denúncia aberta com as **etapas** (Recebida → Em análise → Encaminhada → Concluída) e as abas Atendimento, Local e Histórico. À direita, o **mapa**, os **envios por e-mail** e o **histórico do denunciante** (outras denúncias da mesma pessoa pelo código cifrado — ninguém sabe quem é)." },
      { img: [I("41-central-denuncias"), "Fila, denúncia aberta e o local"], larga: true },
      { lista: ["**Abriu, assumiu**: ao abrir um atendimento da fila, ele fica com você (não há botão Assumir) — ninguém atende a mesma denúncia duas vezes.", "Os cartões vermelhos são os novos; os com número azul têm mensagens não lidas.", "**Arquivar** (trote, repetida, sem informação, de outro órgão) pede o motivo e tira a denúncia da fila."] },
    ],
  },
  {
    titulo: "Conversa ao vivo e registro da denúncia",
    blocos: [
      { p: "Na aba **Atendimento** fica a **conversa ao vivo** com o denunciante anônimo (WhatsApp ou chat do site): texto, foto, vídeo, documento, **áudio gravado na hora**, localização e respostas prontas. O que você escreve chega à pessoa na hora." },
      { img: [I("43-central-atendimento"), "Conversa ao vivo com o denunciante"], larga: true },
      { passos: ["Converse e peça o que falta (endereço, ponto de referência, fotos).", "Clique em **＋ Registrar denúncia**: o relato já vem com o que a pessoa escreveu e os anexos da conversa entram na denúncia.", "Escolha a **natureza** (com os campos dela), preencha o **local** e os **envolvidos**.", "Clique em **Registrar e escolher os e-mails**: a denúncia é gravada com o número do atendimento, o denunciante recebe o protocolo e o atendimento é encerrado."] },
      { img: [I("44-central-registrar-denuncia"), "Registrar a denúncia"], larga: true },
    ],
  },
  {
    titulo: "Enviar aos órgãos por e-mail",
    blocos: [
      { p: "No lugar da difusão, a denúncia vai **por e-mail em PDF** (com o logo, a natureza, o local com o mapa, o relato, os envolvidos e as fotos — **sem nenhum dado de quem denunciou**). A janela abre sozinha depois do registro e também pelo botão **✉ Enviar por e-mail**." },
      { img: [I("42-central-enviar-email"), "Escolher os órgãos e outro e-mail"], larga: true },
      { lista: ["Os órgãos vêm do **cadastro de órgãos** do Disque Denúncia (só os que têm e-mail).", "Dá para mandar também para **outro e-mail** (vários, separados por vírgula).", "Cada envio aparece à direita, em **Enviada por e-mail**: para quem, quando, por quem e se deu **erro** (com o motivo).", "O envio usa o e-mail configurado nos Parâmetros do Disque Denúncia."] },
    ],
  },
  {
    titulo: "Dashboard",
    blocos: [
      { p: "Menu **Dashboard**: o retrato do período (padrão: o mês atual) com exportação em Excel (CSV)." },
      { img: [I("45-central-dashboard"), "Dashboard da Central"], larga: true },
      { lista: ["**Total de denúncias, No prazo, Finalizadas e Taxa de resolutividade** — cartões em degradê com a tendência dos últimos dias.", "**Por situação** (novas, em análise, encaminhadas, concluídas, arquivadas), cada uma com os últimos 14 dias.", "**Situação do prazo** (72 horas para encaminhar), **Tramitação atual** e **Resolutividade total**.", "**Top 10 naturezas** e **Top 10 municípios**, **denúncias por dia**, **por canal** e **por hora do dia**."] },
    ],
  },
  {
    titulo: "Indicadores e Relatórios",
    blocos: [
      { p: "**Indicadores** (7, 30 ou 90 dias): recebidas, encaminhadas por e-mail, arquivadas, tempo até atender, por dia, natureza, município, canal e situação." },
      { img: [I("46-central-indicadores"), "Indicadores"], larga: true },
      { p: "**Relatórios**: filtre por período, natureza, município, canal, situação e palavra; exporte em **Excel (CSV)** ou **imprima/salve em PDF**." },
      { img: [I("47-central-relatorios"), "Relatórios"], larga: true },
    ],
  },
  {
    titulo: "No celular",
    blocos: [
      { p: "A Central funciona inteira no celular: o menu (☰) leva a Denúncias, Dashboard, Indicadores, Relatórios e Sair; a fila e a denúncia abrem em tela cheia." },
      { img: [I("48-central-celular"), "Central no celular"] },
    ],
  },
  {
    titulo: "Layout, visual e fontes do site (white-label, sem programação)",
    blocos: [
      { p: "Cada órgão deixa o site com a sua cara: no /admin → Configurações → **Modelos e fontes** escolhe o **layout** (como o site é organizado e onde fica o menu — vale em todas as páginas públicas), o **visual** (cores, cantos, cartões) e as **fontes**, sem nova versão do site. O padrão é o **Padrão Disque Denúncia** — nada muda até alguém escolher outro." },
      { tabela: { colunas: ["Layout", "Como fica"], linhas: [
        ["Clássico", "O de hoje: banner com os botões, cartões de acesso, notícias e como funciona."],
        ["Institucional", "Cara de governo: faixa do órgão, serviços em grade, texto sobre o programa e canais de atendimento."],
        ["Impacto", "Banner de tela cheia, números grandes e procurados, desaparecidos e recompensas em destaque."],
        ["Compacto", "Direto e pensado para o celular: botões grandes e atalhos em lista."],
        ["Menu lateral", "Menu fixo à esquerda em todas as páginas, com cara de aplicativo."],
        ["Tela dividida", "Metade da tela fixa com a chamada para denunciar; a outra metade rola."],
        ["Mosaico", "Sem banner: blocos de tamanhos diferentes."],
        ["Jornal", "Capa de portal de notícias: manchete, colunas e coluna lateral com denúncia e procurados."]] } },
      { img: ["../modelos-site/manual-institucional.jpg", "Layout Institucional"], larga: true },
      { img: ["../modelos-site/manual-jornal.jpg", "Layout Jornal"], larga: true },
      { passos: ["Abra **Modelos e fontes** no menu do /admin.", "Clique no cartão do layout, do visual e da fonte — **👁 Ver no site** abre a prévia em outra aba com o conteúdo de verdade (nada é salvo; **Sair da prévia** volta ao que está no ar).", "Confira em **Ver a combinação** e clique em **Salvar**: o site muda na hora."] },
      { lista: ["**Visual**: o Padrão Disque Denúncia, o **Padrão Global** (o visual da P2P Corp) e os modelos por categoria; **Usar também as cores do modelo** traz as cores e o tema dele.", "**Carregar visual ou fonte**: a equipe de design do órgão envia o CSS, a imagem do cartão e as fontes (Google Fonts ou arquivos). Fica só neste site — e vale também na instalação no próprio servidor do órgão. HTML e JavaScript não são aceitos."] },
    ],
  },
];

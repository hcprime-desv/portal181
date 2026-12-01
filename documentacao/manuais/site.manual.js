// GERADO por scripts/manual-do-site.js a partir de telas.json (2026-11-13T00:43:28.935Z).
// node scripts/gerar-manual.js sites/portal181/documentacao/manuais/site.manual.js
module.exports = {
 "arquivo": "Manual_Site_Portal_181",
 "saida": "..",
 "produto": "Portal 181",
 "rotulo": "Manual do site",
 "titulo": "Site Portal 181",
 "sub": "As páginas do site Portal 181 e a área administrativa — o que cada uma mostra e para que serve.",
 "logo": "../../public/images/logo-portal181.png",
 "publico": "Equipe que publica e administra o site",
 "secoes": [
  {
   "titulo": "Página inicial",
   "blocos": [
    {
     "p": "Endereço: `/`. Sua informação pode fazer a diferença. Denuncie de forma anônima, segura e protegida."
    },
    {
     "img": [
      "imagens/manual-01-inicio.png",
      "Página inicial"
     ],
     "larga": true
    }
   ]
  },
  {
   "titulo": "Acompanhar Denúncia",
   "blocos": [
    {
     "p": "Endereço: `/acompanhar`. Consulte o andamento utilizando o protocolo e o código de segurança."
    },
    {
     "img": [
      "imagens/manual-02-acompanhar.png",
      "Acompanhar Denúncia"
     ],
     "larga": true
    }
   ]
  },
  {
   "titulo": "Busca",
   "blocos": [
    {
     "p": "Endereço: `/busca`. Notícias, procurados, desaparecidos, recompensas e páginas."
    },
    {
     "img": [
      "imagens/manual-03-busca.png",
      "Busca"
     ],
     "larga": true
    }
   ]
  },
  {
   "titulo": "Fazer uma Denúncia",
   "blocos": [
    {
     "p": "Endereço: `/denuncie`. Você não precisa se identificar. Sua informação é muito importante."
    },
    {
     "img": [
      "imagens/manual-04-denuncie.png",
      "Fazer uma Denúncia"
     ],
     "larga": true
    }
   ]
  },
  {
   "titulo": "Pessoas Desaparecidas",
   "blocos": [
    {
     "p": "Endereço: `/desaparecidos`. Compartilhe informações de forma segura. Cada detalhe pode ajudar uma família."
    },
    {
     "img": [
      "imagens/manual-05-desaparecidos.png",
      "Pessoas Desaparecidas"
     ],
     "larga": true
    }
   ]
  },
  {
   "titulo": "Notícias e Resultados",
   "blocos": [
    {
     "p": "Endereço: `/noticias`. Resultados obtidos a partir de denúncias e ações das forças de segurança."
    },
    {
     "img": [
      "imagens/manual-06-noticias.png",
      "Notícias e Resultados"
     ],
     "larga": true
    }
   ]
  },
  {
   "titulo": "Procurados pela Justiça",
   "blocos": [
    {
     "p": "Endereço: `/procurados`. Sua informação pode fazer a diferença. Você não precisa se identificar."
    },
    {
     "img": [
      "imagens/manual-07-procurados.png",
      "Procurados pela Justiça"
     ],
     "larga": true
    }
   ]
  },
  {
   "titulo": "Recompensas",
   "blocos": [
    {
     "p": "Endereço: `/recompensas`. Sua informação pode proteger uma vida. Denuncie de forma anônima, segura e protegida."
    },
    {
     "img": [
      "imagens/manual-08-recompensas.png",
      "Recompensas"
     ],
     "larga": true
    }
   ]
  },
  {
   "titulo": "Como funciona o 181",
   "blocos": [
    {
     "p": "Endereço: `/sobre`. O 181 é um canal de comunicação entre o cidadão e a segurança pública."
    },
    {
     "img": [
      "imagens/manual-09-sobre.png",
      "Como funciona o 181"
     ],
     "larga": true
    }
   ]
  },
  {
   "titulo": "Área administrativa (/admin)",
   "blocos": [
    {
     "p": "Endereço: `/admin`. Entrada da equipe com usuário e senha (os mesmos usuários do banco do site, com verificação de segurança automática): ali se editam páginas, avisos, perguntas frequentes, configurações e se respondem os contatos. O site também pode ser gerenciado pelo AdmSite360."
    },
    {
     "img": [
      "imagens/manual-10-admin.png",
      "Área administrativa (/admin)"
     ],
     "larga": true
    }
   ]
  },
  {
   "titulo": "Central de denúncias (/central) — acesso",
   "blocos": [
    {
     "p": "Endereço: `/central` (menu **Restrito → Central**). É onde a equipe do Disque Denúncia **atende, registra e envia aos órgãos** as denúncias que chegam pelo **formulário do site, pelo WhatsApp e pelo chat do site** — tudo numa fila só, com o mesmo protocolo. Entram só os usuários da central (os mesmos do DD360), com permissão de Central."
    },
    {
     "img": [
      "imagens/manual-40-central-login.png",
      "Login da Central de denúncias"
     ],
     "larga": true
    },
    {
     "lista": [
      "O topo é o do site, com **Denúncias · Dashboard · Indicadores · Relatórios**, o dia/noite, a lupa (busca na fila) e o seu nome com **Sair**.",
      "A sessão vale por 12 horas; usuário desativado ou com o acesso vencido não entra.",
      "Um caso pode ser aberto por link direto: `/central?caso=<protocolo>`."
     ]
    }
   ]
  },
  {
   "titulo": "Fila e denúncia aberta",
   "blocos": [
    {
     "p": "À esquerda, a **fila em cartões** com as abas **Novas, Em análise, Encaminhadas, Concluídas e Arquivadas** e a busca por protocolo, bairro ou palavra. No centro, a denúncia aberta com as **etapas** (Recebida → Em análise → Encaminhada → Concluída) e as abas Atendimento, Local e Histórico. À direita, o **mapa**, os **envios por e-mail** e o **histórico do denunciante** (outras denúncias da mesma pessoa pelo código cifrado — ninguém sabe quem é)."
    },
    {
     "img": [
      "imagens/manual-41-central-denuncias.png",
      "Fila, denúncia aberta e o local"
     ],
     "larga": true
    },
    {
     "lista": [
      "**Abriu, assumiu**: ao abrir um atendimento da fila, ele fica com você (não há botão Assumir) — ninguém atende a mesma denúncia duas vezes.",
      "Os cartões vermelhos são os novos; os com número azul têm mensagens não lidas.",
      "**Arquivar** (trote, repetida, sem informação, de outro órgão) pede o motivo e tira a denúncia da fila."
     ]
    }
   ]
  },
  {
   "titulo": "Conversa ao vivo e registro da denúncia",
   "blocos": [
    {
     "p": "Na aba **Atendimento** fica a **conversa ao vivo** com o denunciante anônimo (WhatsApp ou chat do site): texto, foto, vídeo, documento, **áudio gravado na hora**, localização e respostas prontas. O que você escreve chega à pessoa na hora."
    },
    {
     "img": [
      "imagens/manual-43-central-atendimento.png",
      "Conversa ao vivo com o denunciante"
     ],
     "larga": true
    },
    {
     "passos": [
      "Converse e peça o que falta (endereço, ponto de referência, fotos).",
      "Clique em **＋ Registrar denúncia**: o relato já vem com o que a pessoa escreveu e os anexos da conversa entram na denúncia.",
      "Escolha a **natureza** (com os campos dela), preencha o **local** e os **envolvidos**.",
      "Clique em **Registrar e escolher os e-mails**: a denúncia é gravada com o número do atendimento, o denunciante recebe o protocolo e o atendimento é encerrado."
     ]
    },
    {
     "img": [
      "imagens/manual-44-central-registrar-denuncia.png",
      "Registrar a denúncia"
     ],
     "larga": true
    }
   ]
  },
  {
   "titulo": "Enviar aos órgãos por e-mail",
   "blocos": [
    {
     "p": "No lugar da difusão, a denúncia vai **por e-mail em PDF** (com o logo, a natureza, o local com o mapa, o relato, os envolvidos e as fotos — **sem nenhum dado de quem denunciou**). A janela abre sozinha depois do registro e também pelo botão **✉ Enviar por e-mail**."
    },
    {
     "img": [
      "imagens/manual-42-central-enviar-email.png",
      "Escolher os órgãos e outro e-mail"
     ],
     "larga": true
    },
    {
     "lista": [
      "Os órgãos vêm do **cadastro de órgãos** do Disque Denúncia (só os que têm e-mail).",
      "Dá para mandar também para **outro e-mail** (vários, separados por vírgula).",
      "Cada envio aparece à direita, em **Enviada por e-mail**: para quem, quando, por quem e se deu **erro** (com o motivo).",
      "O envio usa o e-mail configurado nos Parâmetros do Disque Denúncia."
     ]
    }
   ]
  },
  {
   "titulo": "Dashboard",
   "blocos": [
    {
     "p": "Menu **Dashboard**: o retrato do período (padrão: o mês atual) com exportação em Excel (CSV)."
    },
    {
     "img": [
      "imagens/manual-45-central-dashboard.png",
      "Dashboard da Central"
     ],
     "larga": true
    },
    {
     "lista": [
      "**Total de denúncias, No prazo, Finalizadas e Taxa de resolutividade** — cartões em degradê com a tendência dos últimos dias.",
      "**Por situação** (novas, em análise, encaminhadas, concluídas, arquivadas), cada uma com os últimos 14 dias.",
      "**Situação do prazo** (72 horas para encaminhar), **Tramitação atual** e **Resolutividade total**.",
      "**Top 10 naturezas** e **Top 10 municípios**, **denúncias por dia**, **por canal** e **por hora do dia**."
     ]
    }
   ]
  },
  {
   "titulo": "Indicadores e Relatórios",
   "blocos": [
    {
     "p": "**Indicadores** (7, 30 ou 90 dias): recebidas, encaminhadas por e-mail, arquivadas, tempo até atender, por dia, natureza, município, canal e situação."
    },
    {
     "img": [
      "imagens/manual-46-central-indicadores.png",
      "Indicadores"
     ],
     "larga": true
    },
    {
     "p": "**Relatórios**: filtre por período, natureza, município, canal, situação e palavra; exporte em **Excel (CSV)** ou **imprima/salve em PDF**."
    },
    {
     "img": [
      "imagens/manual-47-central-relatorios.png",
      "Relatórios"
     ],
     "larga": true
    }
   ]
  },
  {
   "titulo": "No celular",
   "blocos": [
    {
     "p": "A Central funciona inteira no celular: o menu (☰) leva a Denúncias, Dashboard, Indicadores, Relatórios e Sair; a fila e a denúncia abrem em tela cheia."
    },
    {
     "img": [
      "imagens/manual-48-central-celular.png",
      "Central no celular"
     ]
    }
   ]
  },
  {
   "titulo": "Layout, visual e fontes do site (white-label, sem programação)",
   "blocos": [
    {
     "p": "Cada órgão deixa o site com a sua cara: no /admin → Configurações → **Modelos e fontes** escolhe o **layout** (como o site é organizado e onde fica o menu — vale em todas as páginas públicas), o **visual** (cores, cantos, cartões) e as **fontes**, sem nova versão do site. O padrão é o **Padrão Disque Denúncia** — nada muda até alguém escolher outro."
    },
    {
     "tabela": {
      "colunas": [
       "Layout",
       "Como fica"
      ],
      "linhas": [
       [
        "Clássico",
        "O de hoje: banner com os botões, cartões de acesso, notícias e como funciona."
       ],
       [
        "Institucional",
        "Cara de governo: faixa do órgão, serviços em grade, texto sobre o programa e canais de atendimento."
       ],
       [
        "Impacto",
        "Banner de tela cheia, números grandes e procurados, desaparecidos e recompensas em destaque."
       ],
       [
        "Compacto",
        "Direto e pensado para o celular: botões grandes e atalhos em lista."
       ],
       [
        "Menu lateral",
        "Menu fixo à esquerda em todas as páginas, com cara de aplicativo."
       ],
       [
        "Tela dividida",
        "Metade da tela fixa com a chamada para denunciar; a outra metade rola."
       ],
       [
        "Mosaico",
        "Sem banner: blocos de tamanhos diferentes."
       ],
       [
        "Jornal",
        "Capa de portal de notícias: manchete, colunas e coluna lateral com denúncia e procurados."
       ]
      ]
     }
    },
    {
     "img": [
      "../modelos-site/manual-institucional.jpg",
      "Layout Institucional"
     ],
     "larga": true
    },
    {
     "img": [
      "../modelos-site/manual-jornal.jpg",
      "Layout Jornal"
     ],
     "larga": true
    },
    {
     "passos": [
      "Abra **Modelos e fontes** no menu do /admin.",
      "Clique no cartão do layout, do visual e da fonte — **👁 Ver no site** abre a prévia em outra aba com o conteúdo de verdade (nada é salvo; **Sair da prévia** volta ao que está no ar).",
      "Confira em **Ver a combinação** e clique em **Salvar**: o site muda na hora."
     ]
    },
    {
     "lista": [
      "**Visual**: o Padrão Disque Denúncia, o **Padrão Global** (o visual da P2P Corp) e os modelos por categoria; **Usar também as cores do modelo** traz as cores e o tema dele.",
      "**Carregar visual ou fonte**: a equipe de design do órgão envia o CSS, a imagem do cartão e as fontes (Google Fonts ou arquivos). Fica só neste site — e vale também na instalação no próprio servidor do órgão. HTML e JavaScript não são aceitos."
     ]
    }
   ]
  }
 ]
};

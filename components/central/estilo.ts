// ESTILO DA CENTRAL DE DENÚNCIAS do site (dono, 30/11/2026) — o MESMO da central do PetGo360 (sites/petgo/components/centralDenuncia/
// estilo.ts, layout aprovado "modelo 6"), com o AZUL do Portal 181 no lugar do roxo, + o menu (Denúncias · Indicadores ·
// Relatórios) e as peças de indicadores e relatórios. Escopo `.cdp` (não vaza para o resto do site).
export const CSS_CENTRAL = `
.cdp{--cdp-fundo:#F4F6FA;--cdp-card:#fff;--cdp-borda:#E6E8EF;--cdp-linha:#EEF0F5;--cdp-txt:#1E2A44;--cdp-sub:#5B6478;--cdp-fraco:#8A92A6;--cdp-sel:#F3EEFF;
  --cdp-inp:#fff;--cdp-bolha:#F1F0F6;--cdp-ativo:#2563EB;font-family:inherit;color:var(--cdp-txt);background:var(--cdp-fundo);
  border-radius:16px;padding:14px;font-size:14px;line-height:1.4}
.cdp{--cdp-solido:#F4F6FA}
.cdp.cdp-escuro{--cdp-solido:#0a1630;--cdp-fundo:transparent;--cdp-card:#0e1b3b;--cdp-borda:#1b2f5c;--cdp-linha:#16295a;--cdp-txt:#eaf2ff;--cdp-sub:#8fa6d6;--cdp-fraco:#6f86b8;--cdp-sel:#1b2c5e;
  --cdp-inp:#0a1630;--cdp-bolha:#1b2c5e;--cdp-ativo:#93c5fd}
.cdp *{box-sizing:border-box}
.cdp h1,.cdp h2{margin:0;color:var(--cdp-txt)}
.cdp h2{font-size:18px}.cdp-h1{font-size:20px;font-weight:800;line-height:1.25}
.cdp-titulo{margin:0 2px 10px;font-size:16px}
.cdp-sub{color:var(--cdp-sub);font-size:12.5px}.cdp-fraco{color:var(--cdp-fraco);font-size:12.5px}
.cdp-rot{color:var(--cdp-sub);font-size:12px;font-weight:800;letter-spacing:.04em;margin-bottom:8px}
.cdp-linha{display:flex;justify-content:space-between;align-items:center;gap:6px}
.cdp-card{background:var(--cdp-card);border:1px solid var(--cdp-borda);border-radius:16px}
.cdp-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:12px}
.cdp-kpi{border:1px solid var(--cdp-borda);border-radius:16px;padding:12px 16px}.cdp-kpi-v{font-size:27px;font-weight:800;line-height:1.15;color:var(--cdp-txt)}
.cdp-corpo{display:grid;grid-template-columns:360px minmax(0,1fr) 310px;gap:12px;height:calc(100vh - var(--cdp-desconto, 250px));min-height:520px}
.cdp-fila{padding:14px;display:flex;flex-direction:column;min-height:0}
.cdp-rolagem{overflow:auto;flex:1;min-height:0;padding-right:2px}
.cdp-input{width:100%;background:var(--cdp-inp);border:1px solid var(--cdp-borda);border-radius:10px;padding:9px 12px;color:var(--cdp-txt);font:inherit;outline:none}
.cdp-input:focus{border-color:#2563EB}
.cdp-fila .cdp-input{margin:10px 0}
.cdp-chips{display:flex;gap:6px;flex-wrap:wrap}
.cdp-chip{background:var(--cdp-card);border:1px solid var(--cdp-borda);color:var(--cdp-sub);border-radius:7px;padding:5px 10px;font:inherit;font-size:12px;font-weight:700;cursor:pointer}
.cdp-chip.on{background:#2563EB;border-color:#2563EB;color:#fff}
.cdp-fila .cdp-chips{margin-bottom:10px}
.cdp-pill{display:inline-flex;align-items:center;padding:3px 9px;border-radius:7px;font-size:12px;font-weight:700;white-space:nowrap}
.cdp-cartao{display:block;width:100%;text-align:left;background:var(--cdp-card);border:1px solid var(--cdp-borda);border-left:4px solid #F59E0B;border-radius:12px;padding:10px 12px;margin-bottom:8px;cursor:pointer;font:inherit;color:var(--cdp-txt)}
.cdp-cartao:hover{border-color:#2563EB55}.cdp-cartao.sel{background:var(--cdp-sel);border-color:#2563EB}
.cdp-cartao b{font-size:13.5px}.cdp-corta{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:3px 0 6px}
.cdp-centro{display:flex;flex-direction:column;gap:12px;min-width:0;min-height:0}
.cdp-vazio{padding:40px;text-align:center;color:var(--cdp-sub)}
.cdp-acoes{display:flex;gap:7px;flex-wrap:wrap;justify-content:flex-end}
.cdp-btn{border:1px solid var(--cdp-borda);background:var(--cdp-card);color:var(--cdp-txt);border-radius:10px;padding:8px 13px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}
.cdp-btn:disabled{opacity:.5;cursor:not-allowed}
.cdp-btn-p{background:#2563EB;border-color:#2563EB;color:#fff}.cdp-btn-suave{background:#2563EB22;border-color:transparent;color:var(--cdp-ativo)}
.cdp-btn-ok{background:#06B19722;border-color:transparent;color:#06B197}
.cdp-etapas{display:flex;align-items:center;margin-top:14px}
.cdp-etapa{display:flex;align-items:center}.cdp-etapa b{margin:0 10px;font-size:13px;white-space:nowrap}
.cdp-bola{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:13px;flex:none}
.cdp-traco{flex:1;height:3px;border-radius:3px;min-width:20px}
.cdp-aviso{margin-top:12px;background:#06B19718;color:#06B197;border-radius:10px;padding:8px 12px;font-weight:700;font-size:13px}
.cdp-painel{flex:1;display:flex;flex-direction:column;min-height:0;overflow:hidden}
.cdp-abas{display:flex;gap:4px;padding:0 14px;border-bottom:1px solid var(--cdp-linha);flex:none}
.cdp-abas button{background:none;border:0;border-bottom:3px solid transparent;padding:12px;font:inherit;font-weight:800;color:var(--cdp-sub);cursor:pointer}
.cdp-abas button.on{color:var(--cdp-ativo);border-bottom-color:#2563EB}
.cdp-relato{padding:14px 20px;border-bottom:1px solid var(--cdp-linha);flex:none;max-height:42%;overflow:auto}
.cdp-relato p{margin:4px 0 8px;font-size:14.5px;line-height:1.5}
.cdp-fotos{display:flex;gap:8px;flex-wrap:wrap}.cdp-foto{width:104px;height:76px;object-fit:cover;border-radius:12px;display:block;background:#000}
.cdp-pad{padding:16px 20px;overflow:auto}
.cdp-conversa{flex:1;display:flex;flex-direction:column;min-height:0}
.cdp-msgs{flex:1;overflow:auto;padding:14px 20px;min-height:0}
.cdp-bolha{max-width:72%;width:fit-content;background:var(--cdp-bolha);color:var(--cdp-txt);padding:9px 12px;border-radius:14px 14px 14px 4px;margin-bottom:8px}
.cdp-bolha.eu{margin-left:auto;background:#2563EB;color:#fff;border-radius:14px 14px 4px 14px}
.cdp-bolha-rodape{font-size:11px;opacity:.7;text-align:right;margin-top:3px}
.cdp-midia{max-width:280px;max-height:240px;border-radius:10px;display:block}
.cdp-doc{color:inherit;text-decoration:none;display:block;font-weight:700}
.cdp-compor{padding:10px 20px 14px;border-top:1px solid var(--cdp-linha);flex:none}
.cdp-texto{resize:none;min-height:42px;max-height:120px}
.cdp-icone{background:var(--cdp-linha);border:0;border-radius:10px;width:40px;height:40px;font-size:18px;cursor:pointer;flex:none;color:var(--cdp-txt)}
.cdp-mic{background:#2563EB}
.cdp-menu{position:absolute;bottom:46px;left:0;background:var(--cdp-card);border:1px solid var(--cdp-borda);border-radius:12px;box-shadow:0 10px 30px #0003;z-index:5;min-width:230px;overflow:hidden}
.cdp-menu button{display:block;width:100%;text-align:left;background:none;border:0;padding:10px 14px;font:inherit;color:var(--cdp-txt);cursor:pointer}.cdp-menu button:hover{background:var(--cdp-sel)}
.cdp-gravando{background:#EA534A18;border-radius:12px;padding:8px 12px}
.cdp-rec{display:inline-block;width:10px;height:10px;border-radius:50%;background:#EA534A;margin-right:6px;animation:cdpPisca 1s infinite}
@keyframes cdpPisca{50%{opacity:.2}}
.cdp-erro{background:#EA534A18;color:#EA534A;border-radius:10px;padding:7px 10px;margin-bottom:8px;font-size:13px;font-weight:700}
.cdp-lado{padding:16px;overflow:auto}
.cdp-abas-mini{display:flex;gap:4px;margin-bottom:10px;border-bottom:1px solid var(--cdp-linha)}
.cdp-abas-mini button{background:none;border:0;border-bottom:3px solid transparent;padding:6px 8px;font:inherit;font-size:12px;font-weight:800;letter-spacing:.03em;color:var(--cdp-sub);cursor:pointer}
.cdp-abas-mini button.on{color:var(--cdp-ativo);border-bottom-color:#2563EB}
.cdp-mapa{width:100%;border:0;border-radius:12px;display:block;background:var(--cdp-linha)}
.cdp-lt{display:flex;gap:10px;margin-bottom:10px}.cdp-lt-trilho{display:flex;flex-direction:column;align-items:center}
.cdp-lt-bola{width:12px;height:12px;border-radius:50%;margin-top:3px;flex:none}.cdp-lt-fio{flex:1;width:2px;margin-top:3px}
.cdp-lt b{font-size:13px}
.cdp-alerta{margin-top:8px;background:#FFF4E5;border:1px solid #FCD9A8;color:#9A5B00;border-radius:12px;padding:10px 12px;font-size:12.5px}
.cdp-escuro .cdp-alerta{background:#2a1f0b;border-color:#6b4a12;color:#f5c26b}
.cdp-alerta.atraso{background:#EA534A18;border-color:#EA534A66;color:#EA534A}
.cdp-tramite{border:1px solid var(--cdp-borda);border-radius:12px;padding:10px 12px;margin-bottom:8px}
.cdp-nota{margin-top:6px;font-style:italic;color:var(--cdp-sub)}
.cdp-hist{padding:7px 0;border-bottom:1px solid var(--cdp-linha);font-size:13px}
.cdp-modal{position:fixed;inset:0;background:#0009;display:grid;place-items:center;z-index:2000;padding:16px}
.cdp-modal-caixa{width:620px;max-width:100%;max-height:92vh;display:flex;flex-direction:column;padding:18px;color:var(--cdp-txt)}
.cdp-modal-lista{overflow:auto;flex:1;min-height:120px}
.cdp-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px}
.cdp-campo{display:flex;flex-direction:column;gap:4px;font-size:12.5px;font-weight:700;color:var(--cdp-sub)}
.cdp-campo.largo{grid-column:1/-1}
.cdp-campo textarea.cdp-input{resize:vertical;min-height:84px}
.cdp-ligacao{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;margin-bottom:10px;border-radius:12px;background:#06B19722;border:1px solid #06B197;color:var(--cdp-txt);font-weight:700}
.cdp-ligacao.tocando{animation:cdp-pisca 1s ease-in-out infinite alternate}
@keyframes cdp-pisca{from{background:#06B19722}to{background:#06B19755}}
.cdp-menu-novo{position:absolute;right:0;left:auto;top:44px;bottom:auto;z-index:30;min-width:220px}
.cdp-destino{display:flex;gap:10px;align-items:center;border:1px solid var(--cdp-borda);border-radius:10px;padding:9px 11px;margin-bottom:6px;cursor:pointer}
.cdp-destino.on{border-color:#2563EB;background:var(--cdp-sel)}.cdp-destino.ja{opacity:.55;cursor:default}
/* itens flexíveis não crescem com o conteúdo de uma linha só (texto cortado, atalhos com rolagem) */
.cdp-fila>*,.cdp-rolagem,.cdp-cartao,.cdp-centro>*,.cdp-painel,.cdp-conversa,.cdp-compor,.cdp-msgs,.cdp-relato,.cdp-cab>div{min-width:0}
.cdp-corta{display:block}
/* TELA MÉDIA: fila + atendimento; o lado direito abre na gaveta; ações abaixo do título */
.cdp-m-medio .cdp-cab{flex-direction:column;align-items:stretch!important}.cdp-m-medio .cdp-cab .cdp-acoes{justify-content:flex-start}
.cdp-m-medio .cdp-corpo{grid-template-columns:320px minmax(0,1fr)}
.cdp-gaveta{width:380px;max-width:92vw;height:100%;border-radius:16px 0 0 16px;padding:16px;overflow:auto}
/* CELULAR: fila OU atendimento em tela cheia; indicadores rolam para o lado; mensagem fixa no rodapé */
.cdp-m-celular{padding:8px;border-radius:12px;max-width:100%;overflow-x:hidden}
.cdp-m-celular .cdp-centro.detalhe>*{max-width:100%}
.cdp-m-celular .cdp-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.cdp-m-celular .cdp-kpi{padding:10px 12px;min-width:0}.cdp-m-celular .cdp-kpi-v{font-size:22px}
.cdp-m-celular .cdp-corpo{display:block;height:auto;min-height:0}
.cdp-m-celular .cdp-fila{min-height:0}.cdp-m-celular .cdp-rolagem{overflow:visible}
.cdp-m-celular .cdp-centro.escondido{display:none}
.cdp-m-celular .cdp-centro.detalhe{position:fixed;inset:0;z-index:1500;background:var(--cdp-solido);padding:8px;gap:8px;height:100dvh}
.cdp-m-celular .cdp-h1{font-size:16px}
.cdp-m-celular .cdp-etapas{margin-top:8px}.cdp-m-celular .cdp-etapa b{display:none}
.cdp-m-celular .cdp-bola{width:20px;height:20px;font-size:11px}
.cdp-m-celular .cdp-abas{overflow-x:auto;padding:0 6px}.cdp-m-celular .cdp-abas button{padding:10px 9px;white-space:nowrap;font-size:13px}
.cdp-m-celular .cdp-msgs{padding:10px 12px}.cdp-m-celular .cdp-bolha{max-width:86%}
.cdp-m-celular .cdp-compor{padding:8px 10px 10px}.cdp-m-celular .cdp-compor .cdp-chips{flex-wrap:nowrap;overflow-x:auto}
.cdp-m-celular .cdp-compor .cdp-chip{white-space:nowrap}
.cdp-m-celular .cdp-relato{max-height:none;border-bottom:0}
.cdp-m-celular .cdp-modal-caixa{max-height:96dvh}
.cdp-m-celular .cdp-form{grid-template-columns:minmax(0,1fr)}
/* topo: indicadores + expandir / quem / fechar (sem linhas de título) */
.cdp-topo{display:flex;gap:12px;align-items:stretch;margin-bottom:12px}
.cdp-topo .cdp-kpis{flex:1;min-width:0;margin-bottom:0}
.cdp-topo-acoes{display:flex;flex-direction:column;gap:6px;flex:none}
.cdp-topo-acoes .cdp-icone{width:36px;height:36px;font-size:16px;display:grid;place-items:center;border:1px solid var(--cdp-borda);background:var(--cdp-card)}
.cdp-quem{cursor:help}
.cdp-fechar:hover{background:#FDECEC;color:#EA534A}
.cdp-m-celular .cdp-topo-acoes{flex-direction:column}
/* tela cheia: cobre o site/painel inteiro */
.cdp.cdp-cheia{position:fixed;inset:0;z-index:2000;border-radius:0;overflow:auto;background:var(--cdp-solido)}
.cdp.cdp-cheia.cdp-escuro{background:linear-gradient(160deg,#07122b,#0b1d45 60%,#0a1630)}
html.cdp-modo-cheio body{overflow:hidden!important}
/* a busca da fila não estica (o CSS do painel deixava o input com 369 px de altura) */
.cdp input.cdp-input,.cdp select.cdp-input{flex:0 0 auto!important;height:40px!important;min-height:0!important}
/* COLUNA DO MEIO (18/11/2026): com a coluna estreita, o título fica numa linha e os botões embaixo (antes o título quebrava
   em 4 linhas e empurrava o campo de escrever para fora da tela); o relato ocupa no máximo 28% e os atalhos rolam numa linha */
.cdp-centro{container-type:inline-size}
@container (max-width: 860px){
  .cdp-cab{flex-direction:column;align-items:stretch!important}
  .cdp-cab .cdp-acoes{justify-content:flex-start;flex-wrap:wrap!important}
}
.cdp-relato{max-height:28%}
.cdp-compor .cdp-chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin}
.cdp-compor .cdp-chip{white-space:nowrap}
.cdp-msgs{min-height:60px}

/* ── menu da central (Denúncias · Indicadores · Relatórios) ── */
.cdp-nav{display:flex;align-items:center;gap:6px;background:var(--cdp-card);border:1px solid var(--cdp-borda);border-radius:16px;padding:6px 10px;margin-bottom:12px}
.cdp-nav-titulo{font-weight:800;font-size:15px;margin-right:auto;display:flex;align-items:center;gap:8px}
.cdp-nav-itens{display:flex;gap:4px;margin:0 auto}
.cdp-nav-itens button{background:none;border:0;border-bottom:3px solid transparent;padding:10px 14px;font:inherit;font-weight:800;color:var(--cdp-sub);cursor:pointer}
.cdp-nav-itens button.on{color:var(--cdp-ativo);border-bottom-color:#2563EB}
.cdp-nav-quem{margin-left:auto;display:flex;align-items:center;gap:10px}
.cdp-avatar{width:34px;height:34px;border-radius:50%;background:#2563EB22;color:var(--cdp-ativo);display:grid;place-items:center;font-weight:800;font-size:13px}
.cdp-m-celular .cdp-nav{flex-wrap:wrap}.cdp-m-celular .cdp-nav-itens{order:3;width:100%;justify-content:space-around}.cdp-m-celular .cdp-nav-titulo span{display:none}
/* ── indicadores e relatórios ── */
.cdp-grade3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.cdp-m-medio .cdp-grade3{grid-template-columns:repeat(2,minmax(0,1fr))}.cdp-m-celular .cdp-grade3{grid-template-columns:minmax(0,1fr)}
.cdp-grade2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.cdp-m-celular .cdp-grade2{grid-template-columns:minmax(0,1fr)}
.cdp-bloco{padding:16px 18px}
.cdp-barra-l{display:grid;grid-template-columns:minmax(0,170px) 1fr 44px;gap:10px;align-items:center;font-size:13px;padding:4px 0}
.cdp-barra-l b{text-align:right}
.cdp-trilho{height:10px;background:var(--cdp-linha);border-radius:6px;overflow:hidden}.cdp-trilho i{display:block;height:100%;border-radius:6px}
.cdp-colunas{display:flex;align-items:flex-end;gap:3px;height:150px;padding-top:8px}
.cdp-colunas div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0}
.cdp-colunas i{display:block;width:100%;border-radius:4px 4px 0 0;background:#2563EB;min-height:2px}
.cdp-colunas span{font-size:9.5px;color:var(--cdp-fraco);margin-top:3px;white-space:nowrap}
.cdp-tabela{width:100%;border-collapse:collapse;font-size:13px}
.cdp-tabela th{text-align:left;font-size:11.5px;letter-spacing:.04em;color:var(--cdp-sub);padding:9px 10px;border-bottom:1px solid var(--cdp-borda);white-space:nowrap}
.cdp-tabela td{padding:9px 10px;border-bottom:1px solid var(--cdp-linha);vertical-align:top}
.cdp-tabela tr:hover td{background:var(--cdp-sel)}
.cdp-filtros{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin-bottom:12px}
.cdp-m-celular .cdp-filtros,.cdp-m-medio .cdp-filtros{grid-template-columns:repeat(2,minmax(0,1fr))}
.cdp-login{max-width:460px;margin:0 auto}
`;

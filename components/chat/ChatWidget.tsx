"use client";

import { useEffect, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import ChatMotor from "./ChatMotor";
import { motorChat } from "@/lib/chatMotor";
import { useConfiguracao } from "@/components/public/AoVivo";
import SairRapido from "@/components/public/SairRapido";
import { useIdioma } from "@/components/public/Idioma";
import { EVENTO_ABRIR_ASSISTENTE, assistente } from "@/lib/acolhimento";
import styles from "./ChatWidget.module.css";

export interface ChatWidgetProps {
  /** Nome exibido no cabeçalho do chat. Default: "Central de Atendimento". */
  nomeAtendente?: string;
  /** URL de um avatar (imagem) pro cabeçalho — sem isso usa um ícone genérico. */
  avatarUrl?: string;
  /** Texto do balão que aparece ao lado do botão flutuante. */
  rotuloBotao?: string;
  /** Assunto gravado no chamado quando a 1ª mensagem é enviada. */
  assuntoPadrao?: string;
  /** Mensagem mostrada antes de qualquer troca de mensagem. */
  mensagemBoasVindas?: string;
}

// Botão flutuante (canto inferior direito) que abre o chat com a Central de Atendimento. A conversa usa o MESMO MOTOR do
// WhatsApp (10/11/2026 — components/chat/ChatMotor.tsx + lib/chatMotor.ts): o chatbot do DD360 conduz (menu, formulários
// do roteiro, localização) e, no bloco Atendente, a conversa cai na mesma fila do Atendimento, com o mesmo atendente.
//
// Reutilizável em qualquer app Next.js que já siga o mesmo padrão deste
// projeto: precisa existir `@/lib/firebase/client` (db/storage do
// Firebase) e uma env `NEXT_PUBLIC_<APP>_PATH` resolvendo o tenant dentro
// de `lib/firebase/gen.ts` (copie a pasta components/chat/ + lib/chatClient.ts
// + lib/visitante.ts + types/chat.ts pro novo projeto e ajuste só esses
// dois pontos de acesso ao Firebase).
export default function ChatWidget({
  nomeAtendente = "Central de Atendimento",
  avatarUrl,
  rotuloBotao = "Fale conosco",
  assuntoPadrao = "Atendimento pelo site",
  mensagemBoasVindas,
}: ChatWidgetProps) {
  const [aberto, setAberto] = useState(false);
  const [pronto, setPronto] = useState(false);
  useEffect(() => setPronto(true), []);
  void assuntoPadrao;
  // ASSISTENTE (dono, 02/12/2026 — proposta de modernização): o chat ganha o nome e a imagem do personagem da Configuração
  // (lib/acolhimento.ts) e abre pelos botões "Converse com o assistente" das páginas (evento EVENTO_ABRIR_ASSISTENTE).
  const c = useConfiguracao();
  const { t, idioma } = useIdioma();
  const a = assistente(c);
  useEffect(() => {
    const abrir = () => setAberto(true);
    window.addEventListener(EVENTO_ABRIR_ASSISTENTE, abrir);
    return () => window.removeEventListener(EVENTO_ABRIR_ASSISTENTE, abrir);
  }, []);
  const nome = nomeAtendente === "Central de Atendimento" ? a.nome : nomeAtendente; // o padrão vira o nome do assistente

  if (!pronto) return null;

  return (
    <div className={styles.wrapper}>
      {aberto && (
        <div className={styles.celular}>
          {/* Mesmo MOTOR do WhatsApp (chatbot, blocos, fila e atendente), no desenho do celular e com a cor do site */}
          <div className={styles.sair}><SairRapido /></div>
          <ChatMotor motor={motorChat} boasVindas={idioma === "pt" ? mensagemBoasVindas : undefined /* em inglês/espanhol vale a saudação traduzida do chat */} corSite="var(--blue, #075fd7)"
            celular={{ nome, avatar: avatarUrl || a.acenando, aoFechar: () => setAberto(false), altura: 620 }} />
        </div>
      )}

      <button
        type="button"
        className={styles.botaoFlutuante}
        onClick={() => setAberto((v) => !v)}
        aria-label={aberto ? t("chat.fechar") : t("chat.abrir")}
      >
        {!aberto && <span className={styles.balao}>{rotuloBotao === "Canal de Denúncias" ? t("chat.converse", { nome: a.nome }) : rotuloBotao}</span>}
        {aberto ? <X size={24} /> : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={a.acenando} alt="" className={styles.avatarBotao} onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
        )}
        {!aberto && <MessageCircle size={24} className={styles.iconeReserva} />}
      </button>
    </div>
  );
}

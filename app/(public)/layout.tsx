import Moldura from "@/components/public/Moldura";
import BarraAcessibilidade from "@/components/public/BarraAcessibilidade";
import ChatWidget from "@/components/chat/ChatWidget";
import AvisosClient from "@/components/public/AvisosClient";
import AudienciaTracker from "@/components/public/AudienciaTracker";
import ForaDaCentral from "@/components/public/ForaDaCentral";
import { AoVivoProvider } from "@/components/public/AoVivo";
import { IdiomaProvider } from "@/components/public/Idioma";
import { idiomaAtual } from "@/lib/i18nServidor";
import { listarBaralhosAtivos, listarPaginasPublicadas, listarAvisosAtivos, listarConfiguracao } from "@/lib/data";

export const revalidate = 300;

// Moldura do site padrão (p2pcorp): topo fixo, conteúdo, rodapé. Menu,
// páginas, avisos e configuração saem certos no HTML (SSR) e seguem ao vivo
// no navegador (AoVivoProvider e os subscribe* de cada componente).
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [baralhos, paginas, avisos, configuracao, idioma] = await Promise.all([
    listarBaralhosAtivos(),
    listarPaginasPublicadas(),
    listarAvisosAtivos(),
    listarConfiguracao(),
    idiomaAtual(),
  ]);
  return (
    // idioma da parte pública (PT · EN · ES — lib/i18n.ts); /admin e /central ficam fora deste provedor (português)
    <IdiomaProvider idioma={idioma}>
    <AoVivoProvider inicial={configuracao}>
      {/* acessibilidade (A+/A−, alto contraste, Libras) e o aviso fixo de emergência — em todos os layouts */}
      <ForaDaCentral><BarraAcessibilidade /></ForaDaCentral>
      {/* moldura do LAYOUT escolhido no /admin → Modelos e fontes (topo padrão, menu lateral, tela dividida, mosaico ou jornal) */}
      <Moldura baralhosIniciais={baralhos} paginasIniciais={paginas}>{children}</Moldura>
      <ForaDaCentral><AvisosClient avisosIniciais={avisos} /></ForaDaCentral>
      <AudienciaTracker />
      <ForaDaCentral>
        <ChatWidget
          nomeAtendente="Central de Atendimento"
          rotuloBotao="Canal de Denúncias"
          assuntoPadrao="Atendimento pelo site — Portal 181"
          mensagemBoasVindas="Olá! Envie uma mensagem para falar com a Central de Atendimento."
        />
      </ForaDaCentral>
    </AoVivoProvider>
    </IdiomaProvider>
  );
}

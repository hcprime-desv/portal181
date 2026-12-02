import type { Metadata } from "next";
import "./globals.css";
import "./modelos.css";
import { Inter, Poppins } from "next/font/google";
import { listarConfiguracao } from "@/lib/data";
import { botaoTemaDe, scriptTema, temaDe } from "@/lib/tema";
import { fonteDe, scriptPreviaSite, visualDe } from "@/lib/modelosSite";
import { catalogoCompleto } from "@/lib/modelosExtras";
import { idiomaAtual } from "@/lib/i18nServidor";
import { IDIOMAS } from "@/lib/i18n";

// Mesmo padrão do site p2pcorp: títulos em Poppins, texto em Inter; tema
// claro/escuro da Configuração do site (/admin) aplicado antes de pintar.
const titulo = Poppins({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--fonte-titulo", display: "swap" });
const texto = Inter({ subsets: ["latin"], variable: "--fonte-texto", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const c = await listarConfiguracao();
  const nome = c.nomeOrgao || "Portal 181";
  return {
    title: { default: `${nome} — Disque Denúncia`, template: `%s | ${nome}` },
    description:
      "Canal oficial de denúncia anônima, segura e protegida. Denuncie, acompanhe o protocolo e ajude a localizar procurados e desaparecidos.",
    icons: { icon: "/images/simbolo-portal181.png" },
    openGraph: { title: `${nome} — Disque Denúncia`, siteName: nome, locale: "pt_BR", type: "website" },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [c, cat, idioma] = await Promise.all([listarConfiguracao(), catalogoCompleto(), idiomaAtual()]);
  const tema = temaDe(c.tema);
  // VISUAL e FONTES do /admin → Modelos e fontes (lib/modelosSite.ts) — trocam sem build; ?visual= e ?fonte= na URL
  // pré-visualizam (scriptPreviaSite, depois dos links). O LAYOUT da página inicial é escolhido em app/(public)/page.tsx.
  // catálogo = padrão + geral da P2P Corp (admsite360) + deste site (/admin) — lib/modelosExtras.ts
  const visual = visualDe(c.visualSite, cat.visuais);
  const fonte = fonteDe(c.fonteSite, cat.fontes);
  return (
    <html lang={IDIOMAS.find((i) => i.id === idioma)?.html || "pt-BR"} className={`${titulo.variable} ${texto.variable}`} data-tema={tema === "claro" ? "claro" : "escuro"} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTema(tema, botaoTemaDe(c.temaBotao)) }} />
        {/* visual e fontes (salvos ou da prévia do /admin): o script ESCREVE os <link>/<style> — lib/modelosSite.ts */}
        <script dangerouslySetInnerHTML={{ __html: scriptPreviaSite(cat.visuais, cat.fontes, visual.id, fonte?.id || "") }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

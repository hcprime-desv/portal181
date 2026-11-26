/** @type {import('next').NextConfig} */
const nextConfig = {
  // SSR/ISR de verdade, servidor Node próprio (`next start` ou
  // `.next/standalone`) — ver CLAUDE.md. Páginas de conteúdo saem com dado
  // real no HTML (SEO) e seguem ao vivo no navegador (onSnapshot).
  output: "standalone",
  reactStrictMode: true,
  // Os tipos são conferidos pelo `pnpm typecheck` (tsconfig.typecheck.json,
  // que fixa o @types/react 19 deste site). A checagem do `next build` usa o
  // tsconfig.json, onde next/lucide-react resolvem `react` para o @types/react
  // 18 içado dos painéis no store do pnpm e acusam erro falso (o mapeamento
  // não pode ir no tsconfig.json: o webpack passaria a importar os tipos).
  typescript: { ignoreBuildErrors: true },
  // Fixa a raiz do rastreio no próprio site: sem isso o standalone sai
  // aninhado no caminho absoluto do monorepo.
  outputFileTracingRoot: __dirname,
  // CENTRAL DE DENÚNCIAS em /central (dono, 26/11/2026): a Central DD do painel DD360, exportada (site estático, basePath
  // /central) em public/central por `python scripts/central-portal181.py` (raiz do core360). Os arquivos de public/ têm
  // prioridade; as rotas sem arquivo caem no index.html da pasta (export com trailingSlash). O painel usa imagens em
  // /assets/... (caminho fixo) — vêm da cópia em public/central/assets.
  async rewrites() {
    return {
      afterFiles: [
        { source: "/central", destination: "/central/index.html" },
        { source: "/central/:caminho*", destination: "/central/:caminho*/index.html" },
        { source: "/assets/:caminho*", destination: "/central/assets/:caminho*" },
      ],
    };
  },
};

module.exports = nextConfig;

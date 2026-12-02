import type { Metadata } from "next";
import { buscarPaginaPorSlug } from "@/lib/data";
import PaginaConteudo from "@/components/public/PaginaConteudo";

// dinâmica: a página sai no idioma do visitante (cookie idioma-site — lib/i18n.ts); HTML fixo ficaria sempre em português
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const pagina = await buscarPaginaPorSlug(slug);
  return { title: pagina?.titulo ?? "Página" };
}

export default async function PaginaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PaginaConteudo slug={slug} />;
}

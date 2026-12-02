import type { Metadata } from "next";
import { buscarBaralhoPorSlug } from "@/lib/data";
import BaralhoConteudo from "@/components/baralho/BaralhoConteudo";

// dinâmica: a página sai no idioma do visitante (cookie idioma-site — lib/i18n.ts); HTML fixo ficaria sempre em português
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const baralho = await buscarBaralhoPorSlug(slug);
  return { title: baralho?.nome ?? "Baralho" };
}

export default async function BaralhoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BaralhoConteudo slug={slug} />;
}

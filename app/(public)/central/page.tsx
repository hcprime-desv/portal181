import type { Metadata } from "next";
import CentralPortal from "@/components/central/CentralPortal";

// CENTRAL DE DENÚNCIAS (dono, 30/11/2026) — a equipe do Disque Denúncia atende aqui, no próprio site (login = usuários do DD360).
export const metadata: Metadata = { title: "Central de denúncias", robots: { index: false, follow: false } };

export default function CentralPage() {
  return <CentralPortal />;
}

"use client";
// Na CENTRAL DE DENÚNCIAS (/central) não aparecem o chat flutuante nem o aviso em janela do site — atrapalham quem atende.
import { usePathname } from "next/navigation";

export default function ForaDaCentral({ children }: { children: React.ReactNode }) {
  const rota = usePathname() || "/";
  return rota.startsWith("/central") ? null : <>{children}</>;
}

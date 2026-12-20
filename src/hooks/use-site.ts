import { useSuspenseQuery } from "@tanstack/react-query";
import conexaoSofa from "@/assets/conexao-sofa.jpg";
import dispositivos from "@/assets/dispositivos.jpg";
import estudo from "@/assets/estudo.jpg";
import familia from "@/assets/familia.jpg";
import fibra from "@/assets/fibra.jpg";
import jogos from "@/assets/jogos.jpg";
import trabalho from "@/assets/trabalho.jpg";
import { siteDataQuery } from "@/lib/site-queries";
import { whatsappUrl, type BannerSlot } from "@/lib/site-settings";

export const DEFAULT_IMAGES: Record<BannerSlot, { url: string; alt: string }> = {
  hero: { url: conexaoSofa, alt: "Mulher sorrindo no sofá, usando o celular com o notebook ao lado" },
  familia: { url: familia, alt: "Família assistindo a um filme no sofá" },
  estudo: { url: estudo, alt: "Estudante fazendo anotações em frente ao notebook" },
  trabalho: { url: trabalho, alt: "Profissional em videochamada no escritório de casa" },
  jogos: { url: jogos, alt: "Jovem com headset jogando online no computador" },
  dispositivos: { url: dispositivos, alt: "Roteador Wi-Fi, celular e tablet sobre um aparador" },
  fibra: { url: fibra, alt: "" },
};

export function useSite() {
  const { data } = useSuspenseQuery(siteDataQuery);
  const image = (slot: BannerSlot) => {
    const custom = data.banners[slot];
    return custom ? { url: custom.url, alt: custom.alt || DEFAULT_IMAGES[slot].alt } : DEFAULT_IMAGES[slot];
  };
  const whatsapp = (message?: string) => whatsappUrl(data.settings, message);
  return { ...data, image, whatsapp };
}

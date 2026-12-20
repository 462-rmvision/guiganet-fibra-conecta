import { useSuspenseQuery } from "@tanstack/react-query";
import conexaoSofa from "@/assets/conexao-sofa.jpg.asset.json";
import dispositivos from "@/assets/dispositivos.jpg.asset.json";
import estudo from "@/assets/estudo.jpg.asset.json";
import familia from "@/assets/familia.jpg.asset.json";
import fibra from "@/assets/fibra.jpg.asset.json";
import jogos from "@/assets/jogos.jpg.asset.json";
import trabalho from "@/assets/trabalho.jpg.asset.json";
import { siteDataQuery } from "@/lib/site-queries";
import { whatsappUrl, type BannerSlot } from "@/lib/site-settings";

export const DEFAULT_IMAGES: Record<BannerSlot, { url: string; alt: string }> = {
  hero: { url: conexaoSofa.url, alt: "Mulher sorrindo no sofá, usando o celular com o notebook ao lado" },
  familia: { url: familia.url, alt: "Família assistindo a um filme no sofá" },
  estudo: { url: estudo.url, alt: "Estudante fazendo anotações em frente ao notebook" },
  trabalho: { url: trabalho.url, alt: "Profissional em videochamada no escritório de casa" },
  jogos: { url: jogos.url, alt: "Jovem com headset jogando online no computador" },
  dispositivos: { url: dispositivos.url, alt: "Roteador Wi-Fi, celular e tablet sobre um aparador" },
  fibra: { url: fibra.url, alt: "" },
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

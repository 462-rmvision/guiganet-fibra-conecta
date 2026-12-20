import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from "./whatsapp";

export const DEFAULT_SETTINGS = {
  // Contato
  phoneDisplay: "(79) 9 9923-9886",
  whatsappNumber: "5579999239886",
  whatsappLink: "https://wa.link/q2kn3t",
  instagramUrl: "https://www.instagram.com/guiganet_/",
  instagramHandle: "@guiganet_",
  email: "",
  address: "",
  businessHours: "",
  // Links externos
  clientAreaUrl: "",
  invoiceUrl: "",
  supportUrl: "",
  speedTestUrl: "https://www.speedtest.net/pt",
  // Página inicial
  announcement: "",
  heroTitle: "Conexão que acompanha o seu mundo.",
  heroText:
    "Mais velocidade, estabilidade e tecnologia para conectar você ao que realmente importa.",
  plansTitle: "Escolha a conexão ideal para você.",
  plansSubtitle: "Encontre o plano perfeito para sua casa, sua família ou seu negócio.",
  coverageTitle: "A GuiGaNet já chegou até você?",
  coverageText:
    "Informe seu endereço. Nossa equipe confere a disponibilidade e responde pelo WhatsApp.",
  experienceTitle: "Uma conexão para acompanhar todos os seus momentos.",
  clientTitle: "Já é cliente GuiGaNet?",
  clientText: "Tenha acesso aos serviços e informações da sua conexão.",
  aboutTitle: "Conectando pessoas, aproximando histórias.",
  aboutText:
    "A GuiGaNet Fibra leva internet por fibra óptica para casas e negócios, com atendimento feito por gente que você pode chamar pelo nome.\n\nNosso compromisso é simples: uma conexão que funciona quando você precisa e uma equipe por perto para resolver quando algo não vai bem.",
  ctaTitle: "Seu próximo nível de conexão começa aqui.",
  ctaText: "Escolha seu plano e venha fazer parte da GuiGaNet Fibra.",
  // Informações institucionais (só aparecem quando preenchidas)
  foundedYear: "",
  customersCount: "",
  citiesServed: "",
  // Marca
  primaryColor: "",
  logoUrl: "",
} as const;

export type SettingKey = keyof typeof DEFAULT_SETTINGS;
export type SiteSettings = Record<SettingKey, string>;

/** Stored values win over defaults; unknown keys and non-string values are ignored. */
export function mergeSettings(stored: unknown): SiteSettings {
  const result: SiteSettings = { ...DEFAULT_SETTINGS };
  if (stored && typeof stored === "object") {
    const record = stored as Record<string, unknown>;
    for (const key of Object.keys(DEFAULT_SETTINGS) as SettingKey[]) {
      const value = record[key];
      if (typeof value === "string") result[key] = value;
    }
  }
  return result;
}

export function whatsappUrl(settings: SiteSettings, message = DEFAULT_WHATSAPP_MESSAGE): string {
  return buildWhatsAppUrl(settings.whatsappNumber, message, settings.whatsappLink);
}

export const BANNER_SLOTS = [
  { slot: "hero", label: "Foto principal (topo da página inicial)" },
  { slot: "familia", label: "Momentos: família" },
  { slot: "estudo", label: "Momentos: estudo" },
  { slot: "trabalho", label: "Momentos: trabalho" },
  { slot: "jogos", label: "Momentos: jogos online" },
  { slot: "dispositivos", label: "Momentos: aparelhos conectados" },
  { slot: "fibra", label: "Fundo de fibra óptica (Sobre nós e chamada final)" },
] as const;

export type BannerSlot = (typeof BANNER_SLOTS)[number]["slot"];

/** Images uploaded in the admin panel are served through this path. */
export function mediaUrl(path: string): string {
  return `/api/public/media/${path}`;
}

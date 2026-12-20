export const DEFAULT_WHATSAPP_MESSAGE = "Olá! Gostaria de conhecer os planos da GuiGaNet Fibra.";

/** Keeps digits only and adds Brazil's country code when it is missing. */
export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("55") && digits.length >= 12) return digits;
  return `55${digits}`;
}

/**
 * Link that opens a WhatsApp chat with the message already typed. When no number is
 * registered, the official short link is used (it cannot carry a custom message).
 */
export function buildWhatsAppUrl(number: string, message: string, fallbackLink = ""): string {
  const normalized = normalizeWhatsAppNumber(number);
  if (!normalized) return fallbackLink;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export type PlanForMessage = { name: string; speed_mbps: number };

/** Message sent when a visitor asks to sign up for a plan: always names the plan and its speed. */
export function planSignupMessage(plan: PlanForMessage): string {
  return `Olá! Quero contratar o plano ${plan.name} de ${plan.speed_mbps} Mega da GuiGaNet Fibra.`;
}

export function formatPrice(priceCents: number | null): string | null {
  if (priceCents === null) return null;
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    priceCents / 100,
  );
}

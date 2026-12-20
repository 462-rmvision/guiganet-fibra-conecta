import { describe, expect, it } from "vitest";
import { matchCoverage, type CoverageRegion } from "@/lib/coverage";
import { buildWhatsAppUrl, formatPrice, planSignupMessage } from "@/lib/whatsapp";

const regions: CoverageRegion[] = [
  { id: "city", state: "SE", city: "Tomar do Geru", neighborhood: null, status: "available" },
  { id: "bairro", state: "SE", city: "Tomar do Geru", neighborhood: "Centro", status: "coming_soon" },
];

describe("coverage check", () => {
  it("never states coverage for an address with no registered region", () => {
    expect(matchCoverage(regions, { state: "SE", city: "Aracaju", neighborhood: "Centro" })).toEqual({
      result: "pending",
      regionId: null,
    });
    expect(matchCoverage([], { state: "SE", city: "Tomar do Geru", neighborhood: "Centro" }).result).toBe(
      "pending",
    );
  });

  it("uses the registered city, ignoring accents and case", () => {
    expect(
      matchCoverage(regions, { state: "se", city: "TOMAR DO GERÚ", neighborhood: "Zona Rural" }),
    ).toEqual({ result: "available", regionId: "city" });
  });

  it("prefers the neighbourhood entry over the city-wide one", () => {
    expect(
      matchCoverage(regions, { state: "SE", city: "Tomar do Geru", neighborhood: "centro" }),
    ).toEqual({ result: "coming_soon", regionId: "bairro" });
  });
});

describe("plan sign-up through WhatsApp", () => {
  it("puts the plan name and speed in the message", () => {
    const message = planSignupMessage({ name: "Fibra 500", speed_mbps: 500 });
    expect(message).toContain("Fibra 500");
    expect(message).toContain("500 Mega");
  });

  it("opens the official number with the message typed", () => {
    expect(buildWhatsAppUrl("(79) 9 9923-9886", "Olá! Quero o plano")).toBe(
      "https://wa.me/5579999239886?text=Ol%C3%A1!%20Quero%20o%20plano",
    );
  });

  it("falls back to the official short link when no number is registered", () => {
    expect(buildWhatsAppUrl("", "oi", "https://wa.link/q2kn3t")).toBe("https://wa.link/q2kn3t");
  });

  it("shows no price for a plan without a registered price", () => {
    expect(formatPrice(null)).toBeNull();
    expect(formatPrice(8000)?.replace(/\s/g, " ")).toBe("R$ 80,00");
  });
});

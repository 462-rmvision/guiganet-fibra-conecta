import { createClient } from "@supabase/supabase-js";
import { notifyOwner } from "@lovable.dev/email-js";
import type { Database } from "@/integrations/supabase/types";
import { matchCoverage, type CoverageRegion, type CoverageResult } from "./coverage";
import { mergeSettings, type SiteSettings } from "./site-settings";

/** Public (signed-out) client for server code: reads and inserts go through the public policies. */
function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export type PublicPlan = {
  id: string;
  name: string;
  speed_mbps: number;
  price_cents: number | null;
  description: string;
  technology: string;
  extra_info: string;
  category: string;
  is_featured: boolean;
  features: string[];
};

export type PublicInstagramPost = { id: string; image_url: string; link_url: string; caption: string };

export type SiteData = {
  settings: SiteSettings;
  plans: PublicPlan[];
  banners: Record<string, { url: string; alt: string }>;
  instagram: PublicInstagramPost[];
};

export async function loadSiteData(): Promise<SiteData> {
  const db = publicClient();
  const [settings, plans, features, banners, instagram] = await Promise.all([
    db.from("site_settings").select("data").eq("id", "main").maybeSingle(),
    db
      .from("plans")
      .select("id, name, speed_mbps, price_cents, description, technology, extra_info, category, is_featured")
      .eq("is_active", true)
      .order("sort_order")
      .order("speed_mbps"),
    db.from("plan_features").select("plan_id, label").order("sort_order"),
    db.from("banners").select("slot, image_url, alt"),
    db
      .from("instagram_posts")
      .select("id, image_url, link_url, caption")
      .eq("is_active", true)
      .order("sort_order")
      .order("created_at", { ascending: false })
      .limit(12),
  ]);

  for (const result of [settings, plans, features, banners, instagram]) {
    if (result.error) console.error("site data read failed", result.error.message);
  }

  const featuresByPlan = new Map<string, string[]>();
  for (const feature of features.data ?? []) {
    const list = featuresByPlan.get(feature.plan_id) ?? [];
    list.push(feature.label);
    featuresByPlan.set(feature.plan_id, list);
  }

  const bannerMap: SiteData["banners"] = {};
  for (const banner of banners.data ?? []) {
    bannerMap[banner.slot] = { url: banner.image_url, alt: banner.alt };
  }

  return {
    settings: mergeSettings(settings.data?.data),
    plans: (plans.data ?? []).map((plan) => ({ ...plan, features: featuresByPlan.get(plan.id) ?? [] })),
    banners: bannerMap,
    instagram: instagram.data ?? [],
  };
}

export type CoverageInput = {
  name: string;
  phone: string;
  cep: string;
  state: string;
  city: string;
  neighborhood: string;
  street: string;
  number: string;
  complement: string;
  trap: string;
};

const RESULT_LABEL: Record<CoverageResult, string> = {
  available: "região cadastrada como atendida",
  coming_soon: "região cadastrada como em breve",
  unavailable: "região cadastrada como não atendida",
  pending: "sem região cadastrada, confirmar manualmente",
};

export async function saveCoverageRequest(
  input: CoverageInput,
): Promise<{ ok: boolean; result: CoverageResult }> {
  const db = publicClient();
  const regions = await db.from("coverage_regions").select("id, state, city, neighborhood, status");
  if (regions.error) console.error("coverage regions read failed", regions.error.message);
  const { result, regionId } = matchCoverage((regions.data ?? []) as CoverageRegion[], input);

  const id = crypto.randomUUID();
  const { error } = await db.from("coverage_requests").insert({
    id,
    name: input.name,
    phone: input.phone,
    cep: input.cep,
    state: input.state.toUpperCase(),
    city: input.city,
    neighborhood: input.neighborhood,
    street: input.street,
    number: input.number,
    complement: input.complement || null,
    auto_result: result,
    matched_region_id: regionId,
  });
  if (error) {
    console.error("coverage request insert failed", error.message);
    return { ok: false, result: "pending" };
  }
  if (input.trap) return { ok: true, result: "pending" };

  await notifyOwner(
    {
      subject: "Nova consulta de cobertura no site",
      text: [
        `Nome: ${input.name}`,
        `WhatsApp: ${input.phone}`,
        `Endereço: ${input.street}, ${input.number}${input.complement ? ` (${input.complement})` : ""}`,
        `Bairro: ${input.neighborhood}`,
        `Cidade: ${input.city} - ${input.state.toUpperCase()}`,
        `CEP: ${input.cep}`,
        `Resultado automático: ${RESULT_LABEL[result]}`,
      ].join("\n"),
    },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `coverage-${id}` },
  );
  return { ok: true, result };
}

export type ContactInput = { name: string; phone: string; message: string; trap: string };

export async function saveContact(input: ContactInput): Promise<{ ok: boolean }> {
  const db = publicClient();
  const id = crypto.randomUUID();
  const { error } = await db.from("leads").insert({
    id,
    kind: "contact",
    name: input.name,
    phone: input.phone,
    message: input.message,
  });
  if (error) {
    console.error("contact insert failed", error.message);
    return { ok: false };
  }
  if (input.trap) return { ok: true };

  await notifyOwner(
    {
      subject: "Nova mensagem de contato no site",
      text: `Nome: ${input.name}\nWhatsApp: ${input.phone}\n\n${input.message}`,
    },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `contact-${id}` },
  );
  return { ok: true };
}

/** Records that a visitor opened WhatsApp to sign up for a plan. The plan label comes from the database. */
export async function savePlanInterest(planId: string): Promise<{ ok: boolean }> {
  const db = publicClient();
  const plan = await db.from("plans").select("id, name, speed_mbps").eq("id", planId).maybeSingle();
  if (plan.error || !plan.data) return { ok: false };
  const { error } = await db.from("leads").insert({
    kind: "plan_interest",
    plan_id: plan.data.id,
    plan_label: `${plan.data.name} (${plan.data.speed_mbps} Mega)`,
  });
  if (error) console.error("plan interest insert failed", error.message);
  return { ok: !error };
}

export async function loadMedia(path: string): Promise<{ body: ArrayBuffer; type: string } | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.storage.from("site-media").download(path);
  if (error || !data) return null;
  return { body: await data.arrayBuffer(), type: data.type || "application/octet-stream" };
}

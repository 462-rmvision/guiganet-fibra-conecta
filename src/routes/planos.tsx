import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { FinalCta, PageHeader } from "@/components/site/HomeSections";
import { PlanDetail, PlansEmpty } from "@/components/site/Plans";
import { PublicError, PublicNotFound, PublicPage } from "@/components/site/PublicPage";
import { useSite } from "@/hooks/use-site";
import { pageMeta } from "@/lib/seo";
import { siteDataQuery } from "@/lib/site-queries";
import { cn } from "@/lib/utils";

const FILTERS = [
  { value: "todos", label: "Todos" },
  { value: "residencial", label: "Residencial" },
  { value: "empresarial", label: "Empresarial" },
] as const;

export const Route = createFileRoute("/planos")({
  validateSearch: z.object({ categoria: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(siteDataQuery),
  head: () => ({
    meta: pageMeta(
      "Planos de internet fibra óptica | GuiGaNet Fibra",
      "Compare os planos de internet por fibra óptica da GuiGaNet e contrate pelo WhatsApp.",
    ),
  }),
  component: PlansPage,
  errorComponent: PublicError,
  notFoundComponent: PublicNotFound,
});

function PlansPage() {
  const { plans, settings } = useSite();
  const { categoria } = Route.useSearch();
  const categories = new Set(plans.map((plan) => plan.category));
  const active = FILTERS.some((f) => f.value === categoria) && categoria ? categoria : "todos";
  const visible = active === "todos" ? plans : plans.filter((plan) => plan.category === active);

  return (
    <PublicPage>
      <PageHeader eyebrow="Planos" title={settings.plansTitle} text={settings.plansSubtitle} />
      <section className="bg-mist py-12 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {categories.size > 1 && (
            <div role="group" aria-label="Filtrar planos" className="mb-8 flex flex-wrap gap-2">
              {FILTERS.map((filter) => (
                <Link
                  key={filter.value}
                  to="/planos"
                  search={filter.value === "todos" ? {} : { categoria: filter.value }}
                  aria-current={active === filter.value ? "true" : undefined}
                  className={cn(
                    "inline-flex h-10 items-center rounded-md border px-4 font-display text-xs font-bold uppercase tracking-wider transition-colors",
                    active === filter.value
                      ? "border-ink bg-ink text-ink-foreground"
                      : "border-input bg-card hover:border-ink",
                  )}
                >
                  {filter.label}
                </Link>
              ))}
            </div>
          )}
          {visible.length === 0 ? (
            <PlansEmpty />
          ) : (
            <div className="grid gap-5">
              {visible.map((plan) => (
                <PlanDetail key={plan.id} plan={plan} />
              ))}
            </div>
          )}
          <p className="mt-8 text-sm text-muted-foreground">
            A instalação depende da disponibilidade da rede no seu endereço.{" "}
            <Link to="/cobertura" className="font-semibold text-foreground underline underline-offset-4">
              Consulte a cobertura
            </Link>
            .
          </p>
        </div>
      </section>
      <FinalCta />
    </PublicPage>
  );
}

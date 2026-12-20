import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Check } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";
import { registerPlanInterest } from "@/lib/site.functions";
import type { PublicPlan } from "@/lib/site.server";
import { cn } from "@/lib/utils";
import { formatPrice, planSignupMessage } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";

/** Opens WhatsApp with the plan named in the message and records the started sign-up. */
export function PlanSignupButton({
  plan,
  variant = "brand",
  className,
}: {
  plan: PublicPlan;
  variant?: ButtonProps["variant"];
  className?: string;
}) {
  const { whatsapp } = useSite();
  const register = useServerFn(registerPlanInterest);
  const interest = useMutation({ mutationFn: register });

  return (
    <Button asChild variant={variant} size="cta" className={className}>
      <a
        href={whatsapp(planSignupMessage(plan))}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => interest.mutate({ data: { planId: plan.id } })}
        aria-label={`Contratar ${plan.name}, ${plan.speed_mbps} Mega, pelo WhatsApp`}
      >
        <WhatsAppIcon className="size-4" /> Contratar
      </a>
    </Button>
  );
}

function PlanPrice({ plan, onDark = false }: { plan: PublicPlan; onDark?: boolean }) {
  const price = formatPrice(plan.price_cents);
  if (!price) {
    return (
      <p className={cn("text-sm font-semibold", onDark ? "text-ink-foreground" : "text-foreground")}>
        Consulte nossos valores
      </p>
    );
  }
  return (
    <p className="flex items-baseline gap-1.5">
      <span className="font-display text-3xl font-extrabold tracking-tight">{price}</span>
      <span className={cn("text-sm", onDark ? "text-ink-muted" : "text-muted-foreground")}>/mês</span>
    </p>
  );
}

function FeaturedPlan({ plan }: { plan: PublicPlan }) {
  return (
    <article className="relative isolate flex h-full flex-col overflow-hidden rounded-lg bg-ink p-7 text-ink-foreground shadow-panel sm:p-9">
      <div
        aria-hidden="true"
        className="absolute -right-16 -top-24 -z-10 h-72 w-56 rotate-[24deg] bg-primary"
      />
      <p className="eyebrow text-ink-foreground/80">{plan.is_featured ? "Em destaque" : "Maior velocidade"}</p>
      <p className="mt-8 flex items-end gap-3">
        <span className="speed-figure text-[6.5rem] sm:text-[8.5rem]">{plan.speed_mbps}</span>
        <span className="speed-figure pb-2 text-3xl text-primary sm:text-4xl">Mega</span>
      </p>
      <h3 className="mt-6 text-xl font-bold">{plan.name}</h3>
      <p className="mt-1 text-sm text-ink-muted">Internet por {plan.technology.toLowerCase()}</p>
      {plan.description && <p className="mt-4 max-w-sm leading-relaxed text-ink-foreground/85">{plan.description}</p>}
      {plan.features.length > 0 && (
        <ul className="mt-6 grid gap-2.5 border-t border-ink-border pt-6 text-sm">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" /> {feature}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto flex flex-col gap-4 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <PlanPrice plan={plan} onDark />
        <PlanSignupButton plan={plan} className="w-full sm:w-auto" />
      </div>
    </article>
  );
}

function PlanRow({ plan }: { plan: PublicPlan }) {
  return (
    <article className="group grid gap-4 border-b border-border px-5 py-6 transition-colors last:border-b-0 hover:bg-accent/60 sm:grid-cols-[8.5rem_minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:px-7">
      <p className="flex items-end gap-2 sm:flex-col sm:items-start sm:gap-1">
        <span className="speed-figure text-6xl text-primary transition-transform duration-300 group-hover:translate-x-1">
          {plan.speed_mbps}
        </span>
        <span className="speed-figure pb-1 text-lg sm:pb-0">Mega</span>
      </p>
      <div className="min-w-0">
        <h3 className="font-bold">{plan.name}</h3>
        {plan.description && (
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{plan.description}</p>
        )}
        <div className="mt-3">
          <PlanPrice plan={plan} />
        </div>
      </div>
      <PlanSignupButton plan={plan} variant="onLight" className="w-full sm:w-auto" />
    </article>
  );
}

export function PlansEmpty() {
  const { whatsapp } = useSite();
  return (
    <div className="rounded-lg border border-dashed border-input bg-card p-8 text-center">
      <p className="font-display text-xl font-bold">Nossos planos estão sendo atualizados.</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        Fale com a nossa equipe para conhecer as velocidades e os valores disponíveis.
      </p>
      <Button asChild variant="brand" size="cta" className="mt-6">
        <a href={whatsapp()} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon className="size-4" /> Falar com a GuiGaNet
        </a>
      </Button>
    </div>
  );
}

/** Home page: one plan in evidence, the others as a compact list. */
export function PlansShowcase() {
  const { plans, settings } = useSite();
  const featured = plans.find((plan) => plan.is_featured) ?? plans.at(-1);
  const others = plans.filter((plan) => plan.id !== featured?.id);

  return (
    <section id="planos" className="bg-mist py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-primary">Planos</p>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-5xl">{settings.plansTitle}</h2>
            <p className="mt-4 text-lg text-muted-foreground">{settings.plansSubtitle}</p>
          </div>
          <Link
            to="/planos"
            className="group inline-flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-foreground"
          >
            Ver detalhes dos planos
            <ArrowRight className="size-4 text-primary transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-10 sm:mt-14">
          {!featured ? (
            <PlansEmpty />
          ) : (
            <div className="grid gap-5 lg:grid-cols-12">
              <div className={cn(others.length ? "lg:col-span-5" : "lg:col-span-12")}>
                <FeaturedPlan plan={featured} />
              </div>
              {others.length > 0 && (
                <div className="overflow-hidden rounded-lg border border-border bg-card lg:col-span-7">
                  {others.map((plan) => (
                    <PlanRow key={plan.id} plan={plan} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Plans page: every plan with its full details. */
export function PlanDetail({ plan }: { plan: PublicPlan }) {
  return (
    <article
      className={cn(
        "grid overflow-hidden rounded-lg border bg-card md:grid-cols-[15rem_minmax(0,1fr)]",
        plan.is_featured ? "border-primary" : "border-border",
      )}
    >
      <div
        className={cn(
          "flex items-end justify-between gap-3 p-6 md:flex-col md:items-start md:justify-center md:p-8",
          plan.is_featured ? "bg-primary text-primary-foreground" : "bg-ink text-ink-foreground",
        )}
      >
        <p className="flex items-end gap-2 md:flex-col md:items-start md:gap-1">
          <span className="speed-figure text-7xl md:text-8xl">{plan.speed_mbps}</span>
          <span className="speed-figure pb-1 text-2xl md:pb-0">Mega</span>
        </p>
        {plan.is_featured && <p className="eyebrow md:mt-5">Em destaque</p>}
      </div>
      <div className="grid gap-6 p-6 md:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="text-2xl font-extrabold">{plan.name}</h2>
            <span className="eyebrow text-muted-foreground">
              {plan.category === "empresarial" ? "Empresarial" : "Residencial"}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Tecnologia: {plan.technology}</p>
          {plan.description && <p className="mt-4 max-w-xl leading-relaxed">{plan.description}</p>}
          {plan.features.length > 0 && (
            <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" /> {feature}
                </li>
              ))}
            </ul>
          )}
          {plan.extra_info && <p className="mt-5 text-xs leading-relaxed text-muted-foreground">{plan.extra_info}</p>}
        </div>
        <div className="grid gap-4 border-t border-border pt-5 lg:min-w-52 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <PlanPrice plan={plan} />
          <PlanSignupButton plan={plan} className="w-full" />
        </div>
      </div>
    </article>
  );
}

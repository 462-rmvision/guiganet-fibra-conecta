import { createFileRoute } from "@tanstack/react-router";
import { Benefits, FinalCta, PageHeader } from "@/components/site/HomeSections";
import { PublicError, PublicNotFound, PublicPage } from "@/components/site/PublicPage";
import { useSite } from "@/hooks/use-site";
import { pageMeta } from "@/lib/seo";
import { siteDataQuery } from "@/lib/site-queries";

export const Route = createFileRoute("/sobre")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteDataQuery),
  head: () => ({
    meta: pageMeta(
      "Sobre nós | GuiGaNet Fibra",
      "Conheça a GuiGaNet Fibra, provedor de internet por fibra óptica com atendimento próximo.",
    ),
  }),
  component: AboutPage,
  errorComponent: PublicError,
  notFoundComponent: PublicNotFound,
});

function AboutPage() {
  const { settings, image } = useSite();
  const photo = image("familia");
  const facts = [
    { label: "Desde", value: settings.foundedYear },
    { label: "Clientes conectados", value: settings.customersCount },
    { label: "Cidades atendidas", value: settings.citiesServed },
  ].filter((fact) => fact.value.trim());

  return (
    <PublicPage>
      <PageHeader eyebrow="Sobre nós" title={settings.aboutTitle} />
      <section className="bg-background py-14 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-16 lg:px-8">
          <div>
            {settings.aboutText
              .split("\n")
              .filter((line) => line.trim())
              .map((paragraph, index) => (
                <p
                  key={paragraph}
                  className={
                    index === 0
                      ? "font-display text-2xl font-bold leading-snug sm:text-3xl"
                      : "mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
                  }
                >
                  {paragraph}
                </p>
              ))}
            {facts.length > 0 && (
              <dl className="mt-10 grid gap-6 border-t-2 border-foreground pt-8 sm:grid-cols-3">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dd className="speed-figure text-5xl text-primary">{fact.value}</dd>
                    <dt className="mt-3 text-sm text-muted-foreground">{fact.label}</dt>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <img
            src={photo.url}
            alt={photo.alt}
            width={1536}
            height={1024}
            className="aspect-[4/3] w-full rounded-lg object-cover lg:aspect-auto lg:h-full"
          />
        </div>
      </section>
      <Benefits />
      <FinalCta />
    </PublicPage>
  );
}

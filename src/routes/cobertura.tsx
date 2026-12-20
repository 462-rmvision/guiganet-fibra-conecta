import { createFileRoute } from "@tanstack/react-router";
import { CoverageSection } from "@/components/site/HomeSections";
import { PublicError, PublicNotFound, PublicPage } from "@/components/site/PublicPage";
import { pageMeta } from "@/lib/seo";
import { siteDataQuery } from "@/lib/site-queries";

export const Route = createFileRoute("/cobertura")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteDataQuery),
  head: () => ({
    meta: pageMeta(
      "Consulte a cobertura | GuiGaNet Fibra",
      "Informe seu endereço e saiba se a internet por fibra óptica da GuiGaNet está disponível para você.",
    ),
  }),
  component: () => (
    <PublicPage>
      <h1 className="sr-only">Consulta de cobertura da GuiGaNet Fibra</h1>
      <CoverageSection />
    </PublicPage>
  ),
  errorComponent: PublicError,
  notFoundComponent: PublicNotFound,
});

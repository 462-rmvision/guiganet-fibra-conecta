import { createFileRoute } from "@tanstack/react-router";
import {
  AboutTeaser,
  Benefits,
  ClientArea,
  CoverageSection,
  Experience,
  FinalCta,
  Hero,
  InstagramSection,
} from "@/components/site/HomeSections";
import { PlansShowcase } from "@/components/site/Plans";
import { PublicError, PublicNotFound, PublicPage } from "@/components/site/PublicPage";
import { pageMeta } from "@/lib/seo";
import { siteDataQuery } from "@/lib/site-queries";

const structuredData = {
  "@context": "https://schema.org",
  "@type": "InternetServiceProvider",
  name: "GuiGaNet Fibra",
  description: "Provedor de internet por fibra óptica.",
  telephone: "+55 79 99923-9886",
  sameAs: ["https://www.instagram.com/guiganet_/"],
};

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteDataQuery),
  head: () => ({
    meta: pageMeta(
      "GuiGaNet Fibra | Internet Fibra Óptica",
      "Conheça a GuiGaNet Fibra. Consulte nossos planos de internet, verifique a cobertura e encontre a conexão ideal para você.",
    ),
    scripts: [{ type: "application/ld+json", children: JSON.stringify(structuredData) }],
  }),
  component: Index,
  errorComponent: PublicError,
  notFoundComponent: PublicNotFound,
});

function Index() {
  return (
    <PublicPage>
      <Hero />
      <PlansShowcase />
      <CoverageSection />
      <Benefits />
      <Experience />
      <ClientArea />
      <AboutTeaser />
      <InstagramSection />
      <FinalCta />
    </PublicPage>
  );
}

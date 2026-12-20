import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { PublicError, PublicNotFound } from "@/components/site/PublicPage";
import { pageMeta } from "@/lib/seo";
import { siteDataQuery } from "@/lib/site-queries";

export const Route = createFileRoute("/termos")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteDataQuery),
  head: () => ({
    meta: pageMeta("Termos de Uso | GuiGaNet Fibra", "Condições de uso do site da GuiGaNet Fibra."),
  }),
  component: () => (
    <LegalPage title="Termos de Uso">
      <div>
        <h2>Sobre este site</h2>
        <p>
          Este site apresenta os planos de internet da GuiGaNet Fibra e permite consultar a cobertura e iniciar o
          atendimento. A contratação é concluída com a nossa equipe, pelo WhatsApp.
        </p>
      </div>
      <div>
        <h2>Planos e valores</h2>
        <p>
          As velocidades, os valores e as condições exibidos podem ser alterados. As condições válidas são as
          confirmadas pela equipe no momento da contratação.
        </p>
      </div>
      <div>
        <h2>Cobertura</h2>
        <p>
          O resultado da consulta de cobertura é uma indicação. A instalação depende da confirmação técnica da
          disponibilidade da rede no endereço informado.
        </p>
      </div>
      <div>
        <h2>Uso do site</h2>
        <p>Ao enviar um formulário, você declara que as informações fornecidas são verdadeiras.</p>
      </div>
    </LegalPage>
  ),
  errorComponent: PublicError,
  notFoundComponent: PublicNotFound,
});

import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { PublicError, PublicNotFound } from "@/components/site/PublicPage";
import { useSite } from "@/hooks/use-site";
import { pageMeta } from "@/lib/seo";
import { siteDataQuery } from "@/lib/site-queries";

export const Route = createFileRoute("/privacidade")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteDataQuery),
  head: () => ({
    meta: pageMeta("Política de Privacidade | GuiGaNet Fibra", "Como a GuiGaNet Fibra trata os dados enviados pelo site."),
  }),
  component: PrivacyPage,
  errorComponent: PublicError,
  notFoundComponent: PublicNotFound,
});

function PrivacyPage() {
  const { settings } = useSite();
  return (
    <LegalPage title="Política de Privacidade">
      <div>
        <h2>Quais dados o site coleta</h2>
        <p>
          Na consulta de cobertura, coletamos nome, WhatsApp e endereço. No formulário de contato, nome, WhatsApp e
          a mensagem enviada. Quando você clica em “Contratar”, registramos apenas qual plano foi escolhido.
        </p>
      </div>
      <div>
        <h2>Para que usamos</h2>
        <p>
          Usamos esses dados para verificar a disponibilidade da rede no seu endereço, responder ao seu contato e
          dar andamento ao pedido de contratação.
        </p>
      </div>
      <div>
        <h2>Serviços de terceiros</h2>
        <p>
          O preenchimento automático do endereço consulta o CEP no serviço ViaCEP. O atendimento continua no
          WhatsApp, que tem a sua própria política de privacidade.
        </p>
      </div>
      <div>
        <h2>Seus direitos</h2>
        <p>
          Você pode pedir a consulta, a correção ou a exclusão dos seus dados pelos nossos canais de atendimento:
          {" "}{settings.phoneDisplay}.
        </p>
      </div>
    </LegalPage>
  );
}

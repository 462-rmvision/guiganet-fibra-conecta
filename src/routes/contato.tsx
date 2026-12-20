import { createFileRoute } from "@tanstack/react-router";
import { Phone } from "lucide-react";
import { ContactForm } from "@/components/site/ContactForm";
import { PageHeader } from "@/components/site/HomeSections";
import { InstagramIcon, WhatsAppIcon } from "@/components/site/icons";
import { PublicError, PublicNotFound, PublicPage } from "@/components/site/PublicPage";
import { useSite } from "@/hooks/use-site";
import { pageMeta } from "@/lib/seo";
import { siteDataQuery } from "@/lib/site-queries";

export const Route = createFileRoute("/contato")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteDataQuery),
  head: () => ({
    meta: pageMeta(
      "Contato | GuiGaNet Fibra",
      "Fale com a GuiGaNet Fibra pelo WhatsApp, telefone ou envie uma mensagem pelo site.",
    ),
  }),
  component: ContactPage,
  errorComponent: PublicError,
  notFoundComponent: PublicNotFound,
});

function ContactPage() {
  const { settings, whatsapp } = useSite();
  const channels = [
    { icon: WhatsAppIcon, label: "WhatsApp", value: settings.phoneDisplay, href: whatsapp() },
    { icon: Phone, label: "Telefone", value: settings.phoneDisplay, href: `tel:+${settings.whatsappNumber}` },
    { icon: InstagramIcon, label: "Instagram", value: settings.instagramHandle, href: settings.instagramUrl },
  ];

  return (
    <PublicPage>
      <PageHeader eyebrow="Contato" title="Fale com a GuiGaNet." text="Escolha o canal que preferir. Nossa equipe responde você." />
      <section className="bg-mist py-14 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:px-8">
          <ul className="border-t-2 border-foreground self-start">
            {channels.map((channel) => (
              <li key={channel.label}>
                <a
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 border-b border-border py-5"
                >
                  <channel.icon className="size-5 text-primary" />
                  <span>
                    <span className="eyebrow block text-muted-foreground">{channel.label}</span>
                    <span className="mt-1 block font-display text-xl font-bold">{channel.value}</span>
                  </span>
                </a>
              </li>
            ))}
            {(settings.address || settings.businessHours) && (
              <li className="border-b border-border py-5 text-sm text-muted-foreground">
                {settings.address && <p>{settings.address}</p>}
                {settings.businessHours && <p className="mt-1">{settings.businessHours}</p>}
              </li>
            )}
          </ul>
          <ContactForm />
        </div>
      </section>
    </PublicPage>
  );
}

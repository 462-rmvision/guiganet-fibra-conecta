import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, FileText, Gauge, Headset, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSite } from "@/hooks/use-site";
import { CoverageForm } from "./CoverageForm";
import { FiberLines, InstagramIcon, WhatsAppIcon } from "./icons";
import { Reveal } from "./Reveal";

export function Hero() {
  const { settings, plans, image } = useSite();
  const photo = image("hero");
  const topSpeed = plans.reduce((max, plan) => Math.max(max, plan.speed_mbps), 0);

  return (
    <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
      <FiberLines className="absolute inset-0 -z-10 size-full opacity-70" />
      <div className="mx-auto grid max-w-7xl lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="px-4 pb-10 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:py-28">
          <p className="eyebrow flex items-center gap-3 text-ink-muted">
            <span aria-hidden="true" className="h-px w-8 bg-primary" /> Internet por fibra óptica
          </p>
          <h1 className="mt-6 text-[2.6rem] font-black leading-[1.02] sm:text-6xl lg:text-7xl">
            {settings.heroTitle}
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-muted">{settings.heroText}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="brand" size="cta">
              <Link to="/planos">Conheça nossos planos</Link>
            </Button>
            <Button asChild variant="onDark" size="cta">
              <Link to="/cobertura">Consulte a cobertura</Link>
            </Button>
          </div>
        </div>

        <div className="relative min-h-[22rem] lg:min-h-0">
          <img
            src={photo.url}
            alt={photo.alt}
            width={1152}
            height={1440}
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover object-[50%_20%] lg:slant-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-ink via-transparent to-transparent lg:bg-linear-to-r lg:from-ink/70 lg:via-transparent"
          />
          {topSpeed > 0 && (
            <div className="absolute bottom-0 left-4 bg-primary px-5 py-4 text-primary-foreground sm:left-6 lg:bottom-12 lg:left-0">
              <p className="eyebrow text-primary-foreground/85">Planos de até</p>
              <p className="mt-1 flex items-end gap-2">
                <span className="speed-figure text-6xl sm:text-7xl">{topSpeed}</span>
                <span className="speed-figure pb-1 text-2xl">Mega</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function CoverageSection() {
  const { settings } = useSite();
  return (
    <section id="cobertura" className="relative isolate overflow-hidden bg-ink py-16 text-ink-foreground sm:py-24">
      <div aria-hidden="true" className="absolute inset-y-0 left-0 -z-10 hidden w-2 bg-primary lg:block" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-16 lg:px-8">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-primary">Cobertura</p>
          <h2 className="mt-3 text-3xl font-extrabold sm:text-5xl">{settings.coverageTitle}</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-muted">{settings.coverageText}</p>
          <ol className="mt-9 grid gap-5 text-sm">
            {[
              "Informe o CEP e complete o endereço.",
              "Conferimos a disponibilidade da rede no seu endereço.",
              "Você continua o atendimento pelo WhatsApp.",
            ].map((step, index) => (
              <li key={step} className="flex items-baseline gap-4 border-t border-ink-border pt-5">
                <span className="speed-figure text-2xl text-primary">{index + 1}</span>
                <span className="text-ink-foreground/90">{step}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="text-foreground">
          <CoverageForm />
        </div>
      </div>
    </section>
  );
}

const BENEFITS = [
  {
    title: "Velocidade",
    text: "Mais velocidade para navegar, trabalhar, estudar e aproveitar seus conteúdos.",
  },
  { title: "Fibra óptica", text: "Tecnologia de conexão por fibra óptica." },
  { title: "Estabilidade", text: "Uma conexão pensada para acompanhar sua rotina." },
  { title: "Atendimento", text: "Conte com nossa equipe para ajudar quando precisar." },
];

export function Benefits() {
  return (
    <section id="vantagens" className="bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
          <div>
            <p className="eyebrow text-primary">Vantagens</p>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-5xl">Por que GuiGaNet.</h2>
          </div>
          <ol className="border-t-2 border-foreground">
            {BENEFITS.map((benefit, index) => (
              <li key={benefit.title}>
                <Reveal
                  delay={index * 60}
                  className="group grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 border-b border-border py-7 sm:grid-cols-[5rem_13rem_minmax(0,1fr)] sm:items-baseline sm:gap-x-6"
                >
                  <span className="speed-figure text-3xl text-primary sm:text-4xl">0{index + 1}</span>
                  <h3 className="self-center text-xl font-bold sm:self-auto sm:text-2xl">{benefit.title}</h3>
                  <p className="col-start-2 mt-2 leading-relaxed text-muted-foreground sm:col-start-3 sm:mt-0">
                    {benefit.text}
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Photo({
  slot,
  caption,
  className,
  width,
  height,
}: {
  slot: "familia" | "estudo" | "trabalho" | "jogos" | "dispositivos";
  caption: string;
  className?: string;
  width: number;
  height: number;
}) {
  const { image } = useSite();
  const photo = image(slot);
  return (
    <Reveal className={className}>
      <figure className="group relative size-full overflow-hidden rounded-lg bg-ink">
        <img
          src={photo.url}
          alt={photo.alt}
          width={width}
          height={height}
          loading="lazy"
          className="size-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
        />
        <figcaption className="absolute bottom-0 left-0 bg-ink px-3 py-2 font-display text-xs font-bold uppercase tracking-wider text-ink-foreground">
          {caption}
        </figcaption>
      </figure>
    </Reveal>
  );
}

export function Experience() {
  const { settings } = useSite();
  return (
    <section className="bg-mist py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-6 lg:grid-cols-12 lg:grid-rows-[15rem_15rem_13rem]">
          <div className="pb-4 sm:col-span-6 lg:col-span-5 lg:row-span-1 lg:self-end lg:pb-6 lg:pr-8">
            <p className="eyebrow text-primary">No seu dia a dia</p>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-5xl">{settings.experienceTitle}</h2>
          </div>
          <Photo slot="familia" caption="Para assistir juntos" width={1536} height={1024} className="aspect-[3/2] sm:col-span-6 lg:col-span-7 lg:row-span-2 lg:aspect-auto" />
          <Photo slot="estudo" caption="Para estudar" width={1152} height={1440} className="aspect-[4/5] sm:col-span-3 lg:col-span-3 lg:row-span-2 lg:row-start-2 lg:aspect-auto" />
          <Photo slot="dispositivos" caption="Todos os aparelhos" width={1024} height={1024} className="aspect-[4/5] sm:col-span-3 lg:col-span-2 lg:row-start-2 lg:aspect-auto" />
          <Photo slot="trabalho" caption="Para trabalhar" width={1536} height={1024} className="aspect-[3/2] sm:col-span-3 lg:col-span-4 lg:row-start-3 lg:col-start-4 lg:aspect-auto" />
          <Photo slot="jogos" caption="Para jogar online" width={1536} height={1024} className="aspect-[3/2] sm:col-span-3 lg:col-span-5 lg:row-start-3 lg:aspect-auto" />
        </div>
      </div>
    </section>
  );
}

export function ClientArea() {
  const { settings, whatsapp } = useSite();
  const fallback = (subject: string) =>
    whatsapp(`Olá! Sou cliente GuiGaNet Fibra e preciso de ajuda com: ${subject}.`);

  const shortcuts = [
    { label: "Central do Cliente", hint: "Seus dados e serviços", href: settings.clientAreaUrl || fallback("Central do Cliente"), direct: Boolean(settings.clientAreaUrl), icon: LayoutGrid },
    { label: "Segunda via de fatura", hint: "Boleto e pagamento", href: settings.invoiceUrl || fallback("segunda via de fatura"), direct: Boolean(settings.invoiceUrl), icon: FileText },
    { label: "Suporte técnico", hint: "Problemas na conexão", href: settings.supportUrl || fallback("suporte técnico"), direct: Boolean(settings.supportUrl), icon: Headset },
    { label: "Atendimento pelo WhatsApp", hint: settings.phoneDisplay, href: whatsapp("Olá! Sou cliente GuiGaNet Fibra e preciso de atendimento."), direct: true, icon: WhatsAppIcon },
    ...(settings.speedTestUrl
      ? [{ label: "Teste de velocidade", hint: "Abre o Speedtest", href: settings.speedTestUrl, direct: true, icon: Gauge }]
      : []),
  ];

  return (
    <section id="cliente" className="bg-background py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:px-8">
        <div>
          <p className="eyebrow text-primary">Para clientes</p>
          <h2 className="mt-3 text-3xl font-extrabold sm:text-5xl">{settings.clientTitle}</h2>
          <p className="mt-4 max-w-md text-lg text-muted-foreground">{settings.clientText}</p>
        </div>
        <ul className="border-t-2 border-foreground">
          {shortcuts.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 border-b border-border py-5 transition-colors hover:bg-accent/60 sm:px-3"
              >
                <item.icon className="size-5 text-primary" />
                <span className="min-w-0">
                  <span className="block font-display text-lg font-bold">{item.label}</span>
                  <span className="block text-sm text-muted-foreground">
                    {item.direct ? item.hint : "Atendimento pelo WhatsApp"}
                  </span>
                </span>
                <ArrowUpRight className="size-5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function AboutTeaser() {
  const { settings, image } = useSite();
  const fibra = image("fibra");
  const first = settings.aboutText.split("\n").find((line) => line.trim()) ?? "";
  return (
    <section className="relative isolate overflow-hidden bg-graphite py-16 text-ink-foreground sm:py-28">
      <img
        src={fibra.url}
        alt=""
        width={1600}
        height={900}
        loading="lazy"
        className="absolute inset-0 -z-10 size-full object-cover opacity-60"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl lg:ml-auto">
          <p className="eyebrow text-primary">Sobre a GuiGaNet</p>
          <h2 className="mt-3 text-3xl font-extrabold sm:text-5xl">{settings.aboutTitle}</h2>
          <p className="mt-6 text-lg leading-relaxed text-ink-foreground/85">{first}</p>
          <Link
            to="/sobre"
            className="group mt-8 inline-flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider"
          >
            Conheça a GuiGaNet
            <ArrowRight className="size-4 text-primary transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function InstagramSection() {
  const { settings, instagram } = useSite();
  return (
    <section className="bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-primary">Instagram</p>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-5xl">Acompanhe a GuiGaNet.</h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Novidades, dicas e avisos em {settings.instagramHandle}.
            </p>
          </div>
          <Button asChild variant="ink" size="cta">
            <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer">
              <InstagramIcon className="size-4" /> Seguir no Instagram
            </a>
          </Button>
        </div>
        {instagram.length > 0 && (
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {instagram.map((post) => (
              <li key={post.id}>
                <a
                  href={post.link_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={post.caption || "Ver publicação no Instagram"}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-md bg-mist"
                >
                  <img
                    src={post.image_url}
                    alt={post.caption}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 grid place-items-center bg-ink/55 text-ink-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <InstagramIcon className="size-7" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function FinalCta() {
  const { settings, whatsapp } = useSite();
  return (
    <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
      <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 hidden w-[38%] bg-primary slant-right lg:block" />
      <FiberLines className="absolute inset-0 -z-10 size-full opacity-40 lg:w-[70%]" />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-28 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-4xl font-black leading-[1.05] sm:text-6xl">{settings.ctaTitle}</h2>
          <p className="mt-5 text-lg text-ink-muted">{settings.ctaText}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="brand" size="cta">
              <Link to="/planos">Quero contratar</Link>
            </Button>
            <Button asChild variant="onDark" size="cta">
              <a href={whatsapp()} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="size-4" /> Falar com um atendente
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PageHeader({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
      <FiberLines className="absolute inset-0 -z-10 size-full opacity-50" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <p className="eyebrow flex items-center gap-3 text-ink-muted">
          <span aria-hidden="true" className="h-px w-8 bg-primary" /> {eyebrow}
        </p>
        <h1 className="mt-5 max-w-3xl text-4xl font-black leading-[1.05] sm:text-6xl">{title}</h1>
        {text && <p className="mt-5 max-w-xl text-lg text-ink-muted">{text}</p>}
      </div>
    </section>
  );
}

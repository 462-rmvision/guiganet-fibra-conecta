import { Link } from "@tanstack/react-router";
import { Menu, Phone, X } from "lucide-react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import logoHorizontal from "@/assets/logo-horizontal.png.asset.json";
import logoStacked from "@/assets/logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useSite } from "@/hooks/use-site";
import { cn } from "@/lib/utils";
import { InstagramIcon, WhatsAppIcon } from "./icons";

const NAV = [
  { label: "Início", to: "/", exact: true },
  { label: "Planos", to: "/planos" },
  { label: "Vantagens", to: "/", hash: "vantagens" },
  { label: "Cobertura", to: "/cobertura" },
  { label: "Sobre nós", to: "/sobre" },
  { label: "Contato", to: "/contato" },
] as const;

function ClientAreaLink({ className, children }: { className?: string; children: ReactNode }) {
  const { settings } = useSite();
  if (settings.clientAreaUrl) {
    return (
      <a href={settings.clientAreaUrl} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to="/" hash="cliente" className={className}>
      {children}
    </Link>
  );
}

function Header() {
  const { settings } = useSite();
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const logo = settings.logoUrl || logoHorizontal.url;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-ink-border bg-ink text-ink-foreground transition-shadow duration-300",
        compact && "shadow-panel",
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-7xl items-center gap-6 px-4 transition-[height] duration-300 sm:px-6 lg:px-8",
          compact ? "h-14 lg:h-16" : "h-16 lg:h-20",
        )}
      >
        <Link to="/" className="shrink-0" aria-label="GuiGaNet Fibra, página inicial">
          <img
            src={logo}
            alt="GuiGaNet Fibra"
            width={900}
            height={206}
            className={cn("w-auto transition-[height] duration-300", compact ? "h-8 lg:h-9" : "h-9 lg:h-11")}
          />
        </Link>

        <nav aria-label="Principal" className="ml-auto hidden items-center gap-7 lg:flex">
          {NAV.map((item) =>
            "hash" in item ? (
              <Link
                key={item.label}
                to={item.to}
                hash={item.hash}
                className="text-sm font-semibold text-ink-muted transition-colors hover:text-ink-foreground"
              >
                {item.label}
              </Link>
            ) : (
              <Link
                key={item.label}
                to={item.to}
                activeOptions={{ exact: "exact" in item, includeHash: false }}
                className="relative py-2 text-sm font-semibold text-ink-muted transition-colors hover:text-ink-foreground"
                activeProps={{
                  className:
                    "text-ink-foreground after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-primary",
                }}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <Button asChild variant="onDark" className="hidden h-10 px-4 text-xs lg:inline-flex">
            <ClientAreaLink>Central do Cliente</ClientAreaLink>
          </Button>
          <Button asChild variant="brand" className="h-10 px-4 text-xs">
            <Link to="/planos">Assine agora</Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Abrir menu"
                className="grid size-10 place-items-center rounded-md border border-ink-border text-ink-foreground transition-colors hover:bg-graphite lg:hidden"
              >
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              aria-describedby={undefined}
              className="flex w-[86vw] max-w-sm flex-col border-ink-border bg-ink p-0 text-ink-foreground [&>button]:hidden"
            >
              <div className="flex h-16 items-center justify-between border-b border-ink-border px-5">
                <SheetTitle className="eyebrow text-ink-muted">Menu</SheetTitle>
                <SheetClose asChild>
                  <button
                    type="button"
                    aria-label="Fechar menu"
                    className="grid size-10 place-items-center rounded-md border border-ink-border"
                  >
                    <X className="size-5" />
                  </button>
                </SheetClose>
              </div>
              <nav aria-label="Menu" className="flex-1 overflow-y-auto px-5 py-4">
                {NAV.map((item, index) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    {...("hash" in item ? { hash: item.hash } : {})}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline gap-4 border-b border-ink-border py-4 font-display text-2xl font-bold"
                  >
                    <span className="text-xs font-semibold text-primary tabular-nums">
                      0{index + 1}
                    </span>
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="grid gap-3 border-t border-ink-border p-5">
                <Button asChild variant="brand" size="cta" onClick={() => setOpen(false)}>
                  <Link to="/planos">Assine agora</Link>
                </Button>
                <Button asChild variant="onDark" size="cta" onClick={() => setOpen(false)}>
                  <ClientAreaLink>Central do Cliente</ClientAreaLink>
                </Button>
                <a
                  href={`tel:+${settings.whatsappNumber}`}
                  className="mt-1 flex items-center justify-center gap-2 text-sm text-ink-muted"
                >
                  <Phone className="size-4" /> {settings.phoneDisplay}
                </a>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { settings, plans, whatsapp } = useSite();
  const logo = settings.logoUrl || logoStacked.url;
  const linkClass = "text-sm text-ink-muted transition-colors hover:text-ink-foreground";

  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr] lg:px-8 lg:py-20">
        <div>
          <img src={logo} alt="GuiGaNet Fibra" width={720} height={603} loading="lazy" className="h-28 w-auto" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-muted">
            Internet por fibra óptica, com atendimento próximo de você.
          </p>
        </div>

        <nav aria-label="Institucional" className="grid content-start gap-3">
          <p className="eyebrow mb-1 text-ink-foreground">GuiGaNet</p>
          <Link to="/sobre" className={linkClass}>Sobre nós</Link>
          <Link to="/cobertura" className={linkClass}>Cobertura</Link>
          <Link to="/contato" className={linkClass}>Contato</Link>
          <ClientAreaLink className={linkClass}>Central do Cliente</ClientAreaLink>
          <Link to="/privacidade" className={linkClass}>Política de Privacidade</Link>
          <Link to="/termos" className={linkClass}>Termos de Uso</Link>
        </nav>

        <nav aria-label="Planos" className="grid content-start gap-3">
          <p className="eyebrow mb-1 text-ink-foreground">Planos</p>
          {plans.slice(0, 5).map((plan) => (
            <Link key={plan.id} to="/planos" className={linkClass}>
              {plan.speed_mbps} Mega
            </Link>
          ))}
          <Link to="/planos" className={linkClass}>Ver todos os planos</Link>
        </nav>

        <div className="grid content-start gap-3">
          <p className="eyebrow mb-1 text-ink-foreground">Atendimento</p>
          <a href={`tel:+${settings.whatsappNumber}`} className="font-display text-2xl font-extrabold">
            {settings.phoneDisplay}
          </a>
          <a href={whatsapp()} target="_blank" rel="noopener noreferrer" className={cn(linkClass, "flex items-center gap-2")}>
            <WhatsAppIcon className="size-4" /> WhatsApp
          </a>
          <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className={cn(linkClass, "flex items-center gap-2")}>
            <InstagramIcon className="size-4" /> {settings.instagramHandle}
          </a>
          {settings.email && (
            <a href={`mailto:${settings.email}`} className={linkClass}>{settings.email}</a>
          )}
          {settings.address && <p className="text-sm text-ink-muted">{settings.address}</p>}
          {settings.businessHours && <p className="text-sm text-ink-muted">{settings.businessHours}</p>}
        </div>
      </div>
      <div className="border-t border-ink-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} GuiGaNet Fibra. Todos os direitos reservados.</p>
          <p>Internet por fibra óptica</p>
        </div>
      </div>
    </footer>
  );
}

function WhatsAppFloat() {
  const { whatsapp } = useSite();
  return (
    <a
      href={whatsapp()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a GuiGaNet pelo WhatsApp"
      className="fixed bottom-4 right-4 z-30 grid size-14 place-items-center rounded-full bg-whatsapp text-primary-foreground shadow-panel transition-transform duration-200 hover:scale-105 active:scale-95 sm:bottom-6 sm:right-6"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const { settings } = useSite();
  const validColor = /^#[0-9a-f]{6}$/i.test(settings.primaryColor);
  const style = validColor
    ? ({ "--primary": settings.primaryColor, "--ring": settings.primaryColor } as CSSProperties)
    : undefined;

  return (
    <div style={style} className="flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Pular para o conteúdo
      </a>
      {settings.announcement && (
        <p className="bg-primary px-4 py-2 text-center text-xs font-semibold text-primary-foreground">
          {settings.announcement}
        </p>
      )}
      <Header />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}

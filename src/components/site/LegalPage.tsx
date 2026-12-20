import type { ReactNode } from "react";
import { PageHeader } from "./HomeSections";
import { PublicPage } from "./PublicPage";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <PublicPage>
      <PageHeader eyebrow="GuiGaNet Fibra" title={title} />
      <section className="bg-background py-14 sm:py-20">
        <div className="mx-auto grid max-w-3xl gap-8 px-4 leading-relaxed sm:px-6 [&_h2]:text-xl [&_h2]:font-bold [&_p]:mt-2 [&_p]:text-muted-foreground">
          {children}
        </div>
      </section>
    </PublicPage>
  );
}

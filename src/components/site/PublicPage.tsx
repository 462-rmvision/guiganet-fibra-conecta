import type { ErrorComponentProps } from "@tanstack/react-router";
import { Link, useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { SiteShell } from "./SiteShell";

export function PublicPage({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}

export function PublicError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4 text-center text-ink-foreground">
      <div className="max-w-md">
        <h1 className="text-2xl font-extrabold">Não foi possível carregar a página</h1>
        <p className="mt-2 text-sm text-ink-muted">Tente novamente em instantes.</p>
        <button
          type="button"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
          className="mt-6 inline-flex h-12 items-center rounded-md bg-primary px-6 font-display text-sm font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary-deep"
        >
          Tentar novamente
        </button>
      </div>
    </div>
  );
}

export function PublicNotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4 text-center text-ink-foreground">
      <div>
        <h1 className="text-2xl font-extrabold">Página não encontrada</h1>
        <Link to="/" className="mt-4 inline-block text-primary underline">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}

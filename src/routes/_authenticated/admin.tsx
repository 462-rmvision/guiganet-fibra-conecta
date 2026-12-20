import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { ExternalLink, LogOut } from "lucide-react";
import logo from "@/assets/logo-horizontal.png.asset.json";
import { LoadingRow } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [{ title: "Painel | GuiGaNet Fibra" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Resumo", exact: true },
  { to: "/admin/planos", label: "Planos" },
  { to: "/admin/cobertura", label: "Cobertura" },
  { to: "/admin/contatos", label: "Contatos" },
  { to: "/admin/conteudo", label: "Conteúdo" },
  { to: "/admin/instagram", label: "Instagram" },
  { to: "/admin/configuracoes", label: "Configurações" },
] as const;

function AdminLayout() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Access is decided by the database: every table also enforces the admin role on its own.
  const isAdmin = useQuery({
    queryKey: ["is-admin", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (error) throw error;
      return data;
    },
  });

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };

  if (isAdmin.isPending) {
    return (
      <div className="grid min-h-screen place-items-center">
        <LoadingRow />
      </div>
    );
  }

  if (!isAdmin.data) {
    return (
      <div className="grid min-h-screen place-items-center bg-mist px-4 text-center">
        <div className="max-w-sm">
          <h1 className="text-2xl font-extrabold">Sem acesso ao painel</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            A conta {user.email} não tem permissão de administrador. Peça a um administrador para autorizar
            o seu e-mail.
          </p>
          <Button variant="ink" size="cta" className="mt-6" onClick={() => void signOut()}>
            Sair
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mist">
      <header className="sticky top-0 z-30 bg-ink text-ink-foreground">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
          <img src={logo.url} alt="GuiGaNet Fibra" width={900} height={206} className="h-7 w-auto" />
          <span className="eyebrow hidden text-ink-muted sm:block">Painel</span>
          <div className="ml-auto flex items-center gap-1">
            <Button asChild variant="ghost" size="sm" className="text-ink-foreground hover:bg-graphite hover:text-ink-foreground">
              <Link to="/" target="_blank">
                <ExternalLink /> Ver site
              </Link>
            </Button>
            <Button variant="ghost" size="sm" className="text-ink-foreground hover:bg-graphite hover:text-ink-foreground" onClick={() => void signOut()}>
              <LogOut /> Sair
            </Button>
          </div>
        </div>
        <nav aria-label="Painel" className="border-t border-ink-border">
          <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: "exact" in item }}
                className="shrink-0 border-b-2 border-transparent px-3 py-3 text-sm font-semibold text-ink-muted transition-colors hover:text-ink-foreground"
                activeProps={{ className: "border-primary text-ink-foreground" }}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </header>
      <main className="px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}

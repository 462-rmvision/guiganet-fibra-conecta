import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminPage, EmptyState, formatDate, LoadingRow, Panel } from "@/components/admin/shared";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/")({ component: Dashboard });

async function total(request: PromiseLike<{ count: number | null; error: unknown }>) {
  const { count, error } = await request;
  if (error) throw error;
  return count ?? 0;
}

const head = { count: "exact", head: true } as const;

function Dashboard() {
  const stats = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: async () => {
      const [plans, coverage, contacts, signups, recentCoverage, recentLeads] = await Promise.all([
        total(supabase.from("plans").select("id", head)),
        total(supabase.from("coverage_requests").select("id", head)),
        total(supabase.from("leads").select("id", head).eq("kind", "contact")),
        total(supabase.from("leads").select("id", head).eq("kind", "plan_interest")),
        supabase.from("coverage_requests").select("id, name, city, neighborhood, created_at").order("created_at", { ascending: false }).limit(5),
        supabase.from("leads").select("id, kind, name, plan_label, message, created_at").order("created_at", { ascending: false }).limit(5),
      ]);
      if (recentCoverage.error) throw recentCoverage.error;
      if (recentLeads.error) throw recentLeads.error;
      return { plans, coverage, contacts, signups, recentCoverage: recentCoverage.data, recentLeads: recentLeads.data };
    },
  });

  if (stats.isPending) return <AdminPage title="Resumo"><LoadingRow /></AdminPage>;
  if (stats.isError) return <AdminPage title="Resumo"><EmptyState>Não foi possível carregar os dados.</EmptyState></AdminPage>;
  const data = stats.data;

  const cards = [
    { label: "Planos cadastrados", value: data.plans, to: "/admin/planos" },
    { label: "Consultas de cobertura", value: data.coverage, to: "/admin/cobertura" },
    { label: "Mensagens de contato", value: data.contacts, to: "/admin/contatos" },
    { label: "Contratações iniciadas", value: data.signups, to: "/admin/contatos" },
  ] as const;

  return (
    <AdminPage title="Resumo" text="O que chegou pelo site.">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} to={card.to} className="rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary">
            <p className="speed-figure text-5xl text-primary">{card.value}</p>
            <p className="mt-3 text-sm text-muted-foreground">{card.label}</p>
          </Link>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Últimas consultas de cobertura">
          {data.recentCoverage.length === 0 ? (
            <EmptyState>Nenhuma consulta recebida ainda.</EmptyState>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {data.recentCoverage.map((row) => (
                <li key={row.id} className="flex justify-between gap-4 py-3">
                  <span className="min-w-0 truncate">{row.name} · {row.neighborhood}, {row.city}</span>
                  <span className="shrink-0 text-muted-foreground">{formatDate(row.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Últimos contatos e contratações">
          {data.recentLeads.length === 0 ? (
            <EmptyState>Nenhum contato recebido ainda.</EmptyState>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {data.recentLeads.map((row) => (
                <li key={row.id} className="flex justify-between gap-4 py-3">
                  <span className="min-w-0 truncate">
                    {row.kind === "plan_interest" ? `Contratação: ${row.plan_label ?? ""}` : `${row.name ?? ""}: ${row.message ?? ""}`}
                  </span>
                  <span className="shrink-0 text-muted-foreground">{formatDate(row.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </AdminPage>
  );
}

import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { AdminPage, EmptyState, formatDate, LoadingRow, Panel, useRefreshSite } from "@/components/admin/shared";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/contatos")({ component: LeadsAdmin });

const STATUS: Record<string, string> = { new: "Novo", contacted: "Respondido", closed: "Encerrado" };

function LeadsAdmin() {
  const refresh = useRefreshSite();
  const leads = useQuery({
    queryKey: ["admin-leads"],
    queryFn: async () => {
      const { data, error } = await supabase.from("leads").select("*").order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data;
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("leads").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => refresh(["admin-leads"]),
    onError: () => toast.error("Não foi possível salvar."),
  });

  const contacts = leads.data?.filter((lead) => lead.kind === "contact") ?? [];
  const signups = leads.data?.filter((lead) => lead.kind === "plan_interest") ?? [];

  return (
    <AdminPage title="Contatos" text="Mensagens enviadas pelo site e contratações iniciadas pelo WhatsApp.">
      <Panel title="Mensagens recebidas">
        {leads.isPending ? <LoadingRow /> : contacts.length === 0 ? (
          <EmptyState>Nenhuma mensagem recebida ainda.</EmptyState>
        ) : (
          <ul className="divide-y divide-border">
            {contacts.map((lead) => (
              <li key={lead.id} className="grid gap-3 py-4 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
                <div className="min-w-0">
                  <p className="font-semibold">{lead.name} · <a className="text-primary underline" href={`https://wa.me/55${(lead.phone ?? "").replace(/^55/, "")}`} target="_blank" rel="noopener noreferrer">{lead.phone}</a></p>
                  <p className="mt-1 whitespace-pre-wrap">{lead.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDate(lead.created_at)}</p>
                </div>
                <Select value={lead.status} onValueChange={(status) => update.mutate({ id: lead.id, status })}>
                  <SelectTrigger className="w-36" aria-label="Andamento"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(STATUS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <Panel title="Contratações iniciadas">
        <p className="mb-4 text-xs text-muted-foreground">
          Cada linha é um clique em “Contratar”. O atendimento continua no WhatsApp, onde ficam o nome e o número do cliente.
        </p>
        {leads.isPending ? <LoadingRow /> : signups.length === 0 ? (
          <EmptyState>Nenhuma contratação iniciada ainda.</EmptyState>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {signups.map((lead) => (
              <li key={lead.id} className="flex justify-between gap-4 py-3">
                <span>{lead.plan_label}</span>
                <span className="text-muted-foreground">{formatDate(lead.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </AdminPage>
  );
}

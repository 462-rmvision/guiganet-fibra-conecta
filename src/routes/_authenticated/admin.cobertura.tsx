import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminPage, EmptyState, formatDate, LoadingRow, Panel, useRefreshSite } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/cobertura")({ component: CoverageAdmin });

const REGION_STATUS: Record<string, string> = { available: "Atendida", coming_soon: "Em breve", unavailable: "Não atendida" };
const REQUEST_STATUS: Record<string, string> = { new: "Novo", contacted: "Em contato", confirmed: "Confirmado", unavailable: "Sem cobertura" };
const AUTO_RESULT: Record<string, string> = { ...REGION_STATUS, pending: "Confirmar manualmente" };

function CoverageAdmin() {
  const refresh = useRefreshSite();
  const [region, setRegion] = useState({ state: "SE", city: "", neighborhood: "", status: "available" });

  const regions = useQuery({
    queryKey: ["admin-regions"],
    queryFn: async () => {
      const { data, error } = await supabase.from("coverage_regions").select("*").order("state").order("city").order("neighborhood");
      if (error) throw error;
      return data;
    },
  });

  const requests = useQuery({
    queryKey: ["admin-coverage-requests"],
    queryFn: async () => {
      const { data, error } = await supabase.from("coverage_requests").select("*").order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      return data;
    },
  });

  const failed = () => toast.error("Não foi possível salvar. Tente novamente.");

  const addRegion = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("coverage_regions").insert({
        state: region.state.trim().toUpperCase(),
        city: region.city.trim(),
        neighborhood: region.neighborhood.trim() || null,
        status: region.status,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Região cadastrada.");
      setRegion({ ...region, city: "", neighborhood: "" });
      refresh(["admin-regions"]);
    },
    onError: failed,
  });

  const updateRegion = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("coverage_regions").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => refresh(["admin-regions"]),
    onError: failed,
  });

  const removeRegion = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("coverage_regions").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => refresh(["admin-regions"]),
    onError: failed,
  });

  const updateRequest = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("coverage_requests").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => refresh(["admin-coverage-requests"]),
    onError: failed,
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (region.state.trim().length !== 2 || !region.city.trim()) return void toast.error("Informe o estado (UF) e a cidade.");
    addRegion.mutate();
  };

  return (
    <AdminPage title="Cobertura" text="O site só informa disponibilidade para as regiões cadastradas aqui. Os demais endereços ficam para confirmação da equipe.">
      <Panel title="Regiões atendidas">
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-[5rem_minmax(0,1fr)_minmax(0,1fr)_10rem_auto] sm:items-end">
          <div className="grid gap-2">
            <Label htmlFor="reg-state">UF</Label>
            <Input id="reg-state" maxLength={2} value={region.state} onChange={(e) => setRegion({ ...region, state: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="reg-city">Cidade</Label>
            <Input id="reg-city" maxLength={120} value={region.city} onChange={(e) => setRegion({ ...region, city: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="reg-neighborhood">Bairro (vazio = cidade toda)</Label>
            <Input id="reg-neighborhood" maxLength={120} value={region.neighborhood} onChange={(e) => setRegion({ ...region, neighborhood: e.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="reg-status">Situação</Label>
            <Select value={region.status} onValueChange={(status) => setRegion({ ...region, status })}>
              <SelectTrigger id="reg-status"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(REGION_STATUS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" variant="brand" disabled={addRegion.isPending}><Plus /> Adicionar</Button>
        </form>
        <div className="mt-5">
          {regions.isPending ? <LoadingRow /> : !regions.data?.length ? (
            <EmptyState>Nenhuma região cadastrada. Enquanto isso, todos os endereços consultados ficam para confirmação manual.</EmptyState>
          ) : (
            <ul className="divide-y divide-border">
              {regions.data.map((row) => (
                <li key={row.id} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 py-3 text-sm">
                  <span className="min-w-0 truncate">{row.city} - {row.state}{row.neighborhood ? ` · ${row.neighborhood}` : " · cidade toda"}</span>
                  <Select value={row.status} onValueChange={(status) => updateRegion.mutate({ id: row.id, status })}>
                    <SelectTrigger className="w-36" aria-label="Situação"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(REGION_STATUS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="icon" aria-label="Excluir região" onClick={() => removeRegion.mutate(row.id)}><Trash2 /></Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Panel>

      <Panel title="Solicitações de cobertura">
        {requests.isPending ? <LoadingRow /> : !requests.data?.length ? (
          <EmptyState>Nenhuma solicitação recebida ainda.</EmptyState>
        ) : (
          <ul className="divide-y divide-border">
            {requests.data.map((row) => (
              <li key={row.id} className="grid gap-3 py-4 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="min-w-0">
                  <p className="font-semibold">{row.name} · <a className="text-primary underline" href={`https://wa.me/55${row.phone.replace(/^55/, "")}`} target="_blank" rel="noopener noreferrer">{row.phone}</a></p>
                  <p className="text-muted-foreground">{row.street}, {row.number}{row.complement ? ` (${row.complement})` : ""} · {row.neighborhood} · {row.city} - {row.state} · CEP {row.cep}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(row.created_at)} · Resultado automático: {AUTO_RESULT[row.auto_result] ?? row.auto_result}</p>
                </div>
                <Select value={row.status} onValueChange={(status) => updateRequest.mutate({ id: row.id, status })}>
                  <SelectTrigger className="w-40" aria-label="Andamento"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(REQUEST_STATUS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </AdminPage>
  );
}

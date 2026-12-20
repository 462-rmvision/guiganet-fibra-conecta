import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AdminPage, EmptyState, LoadingRow, useRefreshSite } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/whatsapp";

export const Route = createFileRoute("/_authenticated/admin/planos")({ component: PlansAdmin });

type Draft = {
  id: string | null;
  name: string;
  speed: string;
  price: string;
  description: string;
  technology: string;
  extra_info: string;
  category: string;
  is_active: boolean;
  is_featured: boolean;
  features: string;
};

const NEW_DRAFT: Draft = {
  id: null, name: "", speed: "", price: "", description: "", technology: "Fibra óptica",
  extra_info: "", category: "residencial", is_active: true, is_featured: false, features: "",
};

/** "89,90" or "89.90" in reais becomes cents; empty means no price registered. */
function parsePrice(value: string): number | null | "invalid" {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const number = Number(trimmed.replace(/[^\d,.]/g, "").replace(/\.(?=\d{3})/g, "").replace(",", "."));
  return Number.isFinite(number) && number >= 0 ? Math.round(number * 100) : "invalid";
}

function PlansAdmin() {
  const refresh = useRefreshSite();
  const [draft, setDraft] = useState<Draft | null>(null);

  const plans = useQuery({
    queryKey: ["admin-plans"],
    queryFn: async () => {
      const [list, features] = await Promise.all([
        supabase.from("plans").select("*").order("sort_order").order("speed_mbps"),
        supabase.from("plan_features").select("plan_id, label").order("sort_order"),
      ]);
      if (list.error) throw list.error;
      if (features.error) throw features.error;
      return list.data.map((plan) => ({
        ...plan,
        features: features.data.filter((f) => f.plan_id === plan.id).map((f) => f.label),
      }));
    },
  });

  const done = (message: string) => {
    toast.success(message);
    refresh(["admin-plans", "admin-dashboard"]);
  };
  const failed = () => toast.error("Não foi possível salvar. Tente novamente.");

  const save = useMutation({
    mutationFn: async (d: Draft) => {
      const price = parsePrice(d.price);
      const speed = Number(d.speed);
      if (!d.name.trim()) throw new Error("Informe o nome do plano.");
      if (!Number.isInteger(speed) || speed <= 0) throw new Error("Informe a velocidade em Mega.");
      if (price === "invalid") throw new Error("Preço inválido.");
      const row = {
        name: d.name.trim(), speed_mbps: speed, price_cents: price, description: d.description.trim(),
        technology: d.technology.trim() || "Fibra óptica", extra_info: d.extra_info.trim(),
        category: d.category, is_active: d.is_active, is_featured: d.is_featured,
      };
      let id = d.id;
      if (id) {
        const { error } = await supabase.from("plans").update(row).eq("id", id);
        if (error) throw error;
      } else {
        const next = (plans.data?.reduce((max, p) => Math.max(max, p.sort_order), 0) ?? 0) + 1;
        const { data, error } = await supabase.from("plans").insert({ ...row, sort_order: next }).select("id").single();
        if (error) throw error;
        id = data.id;
      }
      if (d.is_featured) {
        const { error } = await supabase.from("plans").update({ is_featured: false }).neq("id", id).eq("is_featured", true);
        if (error) throw error;
      }
      const { error: clearError } = await supabase.from("plan_features").delete().eq("plan_id", id);
      if (clearError) throw clearError;
      const labels = d.features.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 12);
      if (labels.length) {
        const planId = id;
        const { error } = await supabase.from("plan_features").insert(labels.map((label, i) => ({ plan_id: planId, label: label.slice(0, 120), sort_order: i })));
        if (error) throw error;
      }
    },
    onSuccess: () => {
      setDraft(null);
      done("Plano salvo. O site já foi atualizado.");
    },
    onError: (error) => toast.error(error instanceof Error && !("code" in error) ? error.message : "Não foi possível salvar."),
  });

  const patch = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: { is_active?: boolean; sort_order?: number } }) => {
      const { error } = await supabase.from("plans").update(values).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => done("Plano atualizado."),
    onError: failed,
  });

  const move = useMutation({
    mutationFn: async ({ index, direction }: { index: number; direction: -1 | 1 }) => {
      const list = [...(plans.data ?? [])];
      const target = index + direction;
      const a = list[index];
      const b = list[target];
      if (!a || !b) return;
      list[index] = b;
      list[target] = a;
      const results = await Promise.all(list.map((plan, i) => supabase.from("plans").update({ sort_order: i + 1 }).eq("id", plan.id)));
      const error = results.find((r) => r.error)?.error;
      if (error) throw error;
    },
    onSuccess: () => done("Ordem atualizada."),
    onError: failed,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("plans").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => done("Plano excluído."),
    onError: failed,
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (draft) save.mutate(draft);
  };

  return (
    <AdminPage
      title="Planos"
      text="Planos sem preço aparecem no site como “Consulte nossos valores”."
      action={
        <Button variant="brand" onClick={() => setDraft(NEW_DRAFT)}>
          <Plus /> Novo plano
        </Button>
      }
    >
      {plans.isPending ? (
        <LoadingRow />
      ) : !plans.data?.length ? (
        <EmptyState>Nenhum plano cadastrado. Crie o primeiro plano para ele aparecer no site.</EmptyState>
      ) : (
        <ul className="grid gap-3">
          {plans.data.map((plan, index) => (
            <li key={plan.id} className="grid gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-display text-lg font-bold">
                  <span className="text-primary">{plan.speed_mbps} Mega</span> {plan.name}
                  {plan.is_featured && <Star className="size-4 fill-primary text-primary" aria-label="Em destaque" />}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatPrice(plan.price_cents) ?? "Sem preço cadastrado"} · {plan.category === "empresarial" ? "Empresarial" : "Residencial"} · {plan.features.length} benefício(s)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="mr-2 flex items-center gap-2 text-sm">
                  <Switch checked={plan.is_active} onCheckedChange={(checked) => patch.mutate({ id: plan.id, values: { is_active: checked } })} />
                  {plan.is_active ? "Ativo" : "Inativo"}
                </label>
                <Button variant="outline" size="icon" aria-label="Subir" disabled={index === 0} onClick={() => move.mutate({ index, direction: -1 })}><ArrowUp /></Button>
                <Button variant="outline" size="icon" aria-label="Descer" disabled={index === plans.data.length - 1} onClick={() => move.mutate({ index, direction: 1 })}><ArrowDown /></Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Editar ${plan.name}`}
                  onClick={() =>
                    setDraft({
                      id: plan.id, name: plan.name, speed: String(plan.speed_mbps),
                      price: plan.price_cents === null ? "" : (plan.price_cents / 100).toFixed(2).replace(".", ","),
                      description: plan.description, technology: plan.technology, extra_info: plan.extra_info,
                      category: plan.category, is_active: plan.is_active, is_featured: plan.is_featured,
                      features: plan.features.join("\n"),
                    })
                  }
                >
                  <Pencil />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Excluir ${plan.name}`}
                  onClick={() => {
                    if (window.confirm(`Excluir o plano ${plan.name}?`)) remove.mutate(plan.id);
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={draft !== null} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{draft?.id ? "Editar plano" : "Novo plano"}</DialogTitle>
            <DialogDescription>As alterações aparecem no site assim que você salvar.</DialogDescription>
          </DialogHeader>
          {draft && (
            <form onSubmit={onSubmit} className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="plan-name">Nome</Label>
                  <Input id="plan-name" maxLength={80} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="plan-speed">Velocidade (Mega)</Label>
                  <Input id="plan-speed" inputMode="numeric" value={draft.speed} onChange={(e) => setDraft({ ...draft, speed: e.target.value.replace(/\D/g, "") })} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="plan-price">Preço mensal (R$)</Label>
                  <Input id="plan-price" inputMode="decimal" placeholder="Deixe vazio para “Consulte”" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="plan-category">Categoria</Label>
                  <Select value={draft.category} onValueChange={(value) => setDraft({ ...draft, category: value })}>
                    <SelectTrigger id="plan-category"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="residencial">Residencial</SelectItem>
                      <SelectItem value="empresarial">Empresarial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="plan-description">Descrição</Label>
                <Textarea id="plan-description" rows={2} maxLength={400} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="plan-features">Benefícios (um por linha)</Label>
                <Textarea id="plan-features" rows={4} value={draft.features} onChange={(e) => setDraft({ ...draft, features: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="plan-technology">Tecnologia de conexão</Label>
                <Input id="plan-technology" maxLength={80} value={draft.technology} onChange={(e) => setDraft({ ...draft, technology: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="plan-extra">Informações adicionais</Label>
                <Textarea id="plan-extra" rows={2} maxLength={400} value={draft.extra_info} onChange={(e) => setDraft({ ...draft, extra_info: e.target.value })} />
              </div>
              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm">
                  <Switch checked={draft.is_active} onCheckedChange={(checked) => setDraft({ ...draft, is_active: checked })} /> Ativo no site
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Switch checked={draft.is_featured} onCheckedChange={(checked) => setDraft({ ...draft, is_featured: checked })} /> Plano em destaque
                </label>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDraft(null)}>Cancelar</Button>
                <Button type="submit" variant="brand" disabled={save.isPending}>
                  {save.isPending && <Loader2 className="animate-spin" />} Salvar plano
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}

import { useMutation, useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_SETTINGS, mergeSettings, type SettingKey, type SiteSettings } from "@/lib/site-settings";
import { LoadingRow, Panel, useRefreshSite } from "./shared";

export type SettingField = { key: SettingKey; label: string; hint?: string; long?: boolean; type?: string };
export type SettingGroup = { title: string; fields: SettingField[] };

export const settingsQuery = {
  queryKey: ["admin-settings"],
  queryFn: async (): Promise<SiteSettings> => {
    const { data, error } = await supabase.from("site_settings").select("data").eq("id", "main").maybeSingle();
    if (error) throw error;
    return mergeSettings(data?.data);
  },
};

export function SettingsForm({ groups }: { groups: SettingGroup[] }) {
  const refresh = useRefreshSite();
  const current = useQuery(settingsQuery);
  const [values, setValues] = useState<SiteSettings | null>(null);

  useEffect(() => {
    if (current.data) setValues(current.data);
  }, [current.data]);

  const save = useMutation({
    mutationFn: async (next: SiteSettings) => {
      const { error } = await supabase.from("site_settings").upsert({ id: "main", data: next });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Alterações salvas. O site já foi atualizado.");
      refresh(["admin-settings"]);
    },
    onError: () => toast.error("Não foi possível salvar. Tente novamente."),
  });

  if (!values) return <LoadingRow />;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (values.primaryColor && !/^#[0-9a-f]{6}$/i.test(values.primaryColor)) {
      return void toast.error("A cor precisa estar no formato #E50914.");
    }
    save.mutate(values);
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      {groups.map((group) => (
        <Panel key={group.title} title={group.title}>
          <div className="grid gap-5 sm:grid-cols-2">
            {group.fields.map((field) => (
              <div key={field.key} className={field.long ? "grid gap-2 sm:col-span-2" : "grid gap-2"}>
                <Label htmlFor={`set-${field.key}`}>{field.label}</Label>
                {field.long ? (
                  <Textarea
                    id={`set-${field.key}`}
                    rows={4}
                    maxLength={2000}
                    value={values[field.key]}
                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                  />
                ) : (
                  <Input
                    id={`set-${field.key}`}
                    type={field.type ?? "text"}
                    maxLength={400}
                    placeholder={DEFAULT_SETTINGS[field.key]}
                    value={values[field.key]}
                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                  />
                )}
                {field.hint && <p className="text-xs text-muted-foreground">{field.hint}</p>}
              </div>
            ))}
          </div>
        </Panel>
      ))}
      <div className="sticky bottom-4 flex justify-end">
        <Button type="submit" variant="brand" size="cta" disabled={save.isPending} className="shadow-panel">
          {save.isPending && <Loader2 className="animate-spin" />} Salvar alterações
        </Button>
      </div>
    </form>
  );
}

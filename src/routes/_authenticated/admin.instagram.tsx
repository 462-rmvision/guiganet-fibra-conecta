import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminPage, EmptyState, ImageUpload, LoadingRow, Panel, useRefreshSite } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/instagram")({ component: InstagramAdmin });

function InstagramAdmin() {
  const refresh = useRefreshSite();
  const posts = useQuery({
    queryKey: ["admin-instagram"],
    queryFn: async () => {
      const { data, error } = await supabase.from("instagram_posts").select("*").order("sort_order").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const failed = () => toast.error("Não foi possível salvar. Tente novamente.");
  const ok = () => refresh(["admin-instagram"]);

  const add = useMutation({
    mutationFn: async (url: string) => {
      const { error } = await supabase.from("instagram_posts").insert({ image_url: url, sort_order: -Math.floor(Date.now() / 1000) });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Publicação adicionada ao site.");
      ok();
    },
    onError: failed,
  });

  const update = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: { link_url?: string; caption?: string; is_active?: boolean } }) => {
      const { error } = await supabase.from("instagram_posts").update(values).eq("id", id);
      if (error) throw error;
    },
    onSuccess: ok,
    onError: failed,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("instagram_posts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: ok,
    onError: failed,
  });

  return (
    <AdminPage
      title="Instagram"
      text="As publicações são adicionadas manualmente: envie a imagem e cole o link da publicação. O site mostra as 12 primeiras."
      action={<ImageUpload folder="instagram" label="Adicionar publicação" onUploaded={(url) => add.mutate(url)} />}
    >
      <Panel>
        {posts.isPending ? <LoadingRow /> : !posts.data?.length ? (
          <EmptyState>Nenhuma publicação cadastrada. O site mostra apenas o botão para seguir no Instagram.</EmptyState>
        ) : (
          <ul className="grid gap-4">
            {posts.data.map((post) => (
              <li key={post.id} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 border-b border-border pb-4 last:border-b-0 last:pb-0">
                <img src={post.image_url} alt="" loading="lazy" className="aspect-[4/5] w-20 rounded-md object-cover" />
                <div className="grid gap-2">
                  <Input
                    aria-label="Link da publicação"
                    type="url"
                    defaultValue={post.link_url}
                    placeholder="https://www.instagram.com/p/..."
                    onBlur={(e) => {
                      const value = e.target.value.trim();
                      if (value && value !== post.link_url) {
                        if (!/^https:\/\//.test(value)) return void toast.error("O link precisa começar com https://");
                        update.mutate({ id: post.id, values: { link_url: value } });
                      }
                    }}
                  />
                  <Input
                    aria-label="Descrição da imagem"
                    defaultValue={post.caption}
                    maxLength={300}
                    placeholder="Descrição da imagem"
                    onBlur={(e) => e.target.value !== post.caption && update.mutate({ id: post.id, values: { caption: e.target.value } })}
                  />
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm">
                      <Switch checked={post.is_active} onCheckedChange={(checked) => update.mutate({ id: post.id, values: { is_active: checked } })} />
                      Visível no site
                    </label>
                    <Button variant="outline" size="icon" aria-label="Remover publicação" onClick={() => remove.mutate(post.id)}><Trash2 /></Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </AdminPage>
  );
}

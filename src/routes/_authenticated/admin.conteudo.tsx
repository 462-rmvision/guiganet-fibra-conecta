import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { SettingsForm, type SettingGroup } from "@/components/admin/SettingsForm";
import { AdminPage, ImageUpload, LoadingRow, Panel, useRefreshSite } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { DEFAULT_IMAGES } from "@/hooks/use-site";
import { supabase } from "@/integrations/supabase/client";
import { BANNER_SLOTS } from "@/lib/site-settings";

export const Route = createFileRoute("/_authenticated/admin/conteudo")({ component: ContentAdmin });

const GROUPS: SettingGroup[] = [
  {
    title: "Topo da página inicial",
    fields: [
      { key: "announcement", label: "Faixa de aviso (opcional)", hint: "Aparece acima do menu quando preenchida." },
      { key: "heroTitle", label: "Título principal" },
      { key: "heroText", label: "Texto de apoio", long: true },
    ],
  },
  {
    title: "Chamadas comerciais",
    fields: [
      { key: "plansTitle", label: "Planos: título" },
      { key: "plansSubtitle", label: "Planos: subtítulo" },
      { key: "coverageTitle", label: "Cobertura: título" },
      { key: "coverageText", label: "Cobertura: texto" },
      { key: "experienceTitle", label: "Momentos: título" },
      { key: "clientTitle", label: "Clientes: título" },
      { key: "clientText", label: "Clientes: texto" },
      { key: "ctaTitle", label: "Chamada final: título" },
      { key: "ctaText", label: "Chamada final: texto" },
    ],
  },
  {
    title: "Sobre a empresa",
    fields: [
      { key: "aboutTitle", label: "Título" },
      { key: "aboutText", label: "Texto institucional", long: true, hint: "Separe os parágrafos com uma linha em branco." },
      { key: "foundedYear", label: "Ano de fundação", hint: "Só aparece no site quando preenchido." },
      { key: "customersCount", label: "Clientes conectados", hint: "Só aparece no site quando preenchido." },
      { key: "citiesServed", label: "Cidades atendidas", hint: "Só aparece no site quando preenchido." },
    ],
  },
];

function ImagesPanel() {
  const refresh = useRefreshSite();
  const banners = useQuery({
    queryKey: ["admin-banners"],
    queryFn: async () => {
      const { data, error } = await supabase.from("banners").select("slot, image_url");
      if (error) throw error;
      return data;
    },
  });

  const change = useMutation({
    mutationFn: async ({ slot, url }: { slot: string; url: string | null }) => {
      const { error } = url
        ? await supabase.from("banners").upsert({ slot, image_url: url }, { onConflict: "slot" })
        : await supabase.from("banners").delete().eq("slot", slot);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Imagem atualizada no site.");
      refresh(["admin-banners"]);
    },
    onError: () => toast.error("Não foi possível salvar a imagem."),
  });

  if (banners.isPending) return <LoadingRow />;

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {BANNER_SLOTS.map(({ slot, label }) => {
        const custom = banners.data?.find((banner) => banner.slot === slot);
        return (
          <li key={slot} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4">
            <img src={custom?.image_url ?? DEFAULT_IMAGES[slot].url} alt="" loading="lazy" className="aspect-square w-24 rounded-md bg-ink object-cover" />
            <div className="grid content-center gap-2">
              <p className="text-sm font-semibold">{label}</p>
              <div className="flex flex-wrap gap-2">
                <ImageUpload folder="banners" label="Trocar" onUploaded={(url) => change.mutate({ slot, url })} />
                {custom && (
                  <Button variant="ghost" onClick={() => change.mutate({ slot, url: null })}>
                    Voltar à original
                  </Button>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function ContentAdmin() {
  return (
    <AdminPage title="Conteúdo" text="Textos e imagens do site. Campos vazios usam o texto padrão.">
      <Panel title="Imagens e banners">
        <ImagesPanel />
      </Panel>
      <SettingsForm groups={GROUPS} />
    </AdminPage>
  );
}

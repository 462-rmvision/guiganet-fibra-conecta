import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { SettingsForm, settingsQuery, type SettingGroup } from "@/components/admin/SettingsForm";
import { AdminPage, EmptyState, ImageUpload, Panel, useRefreshSite } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/configuracoes")({ component: SettingsAdmin });

const GROUPS: SettingGroup[] = [
  {
    title: "Dados de contato",
    fields: [
      { key: "phoneDisplay", label: "Telefone exibido" },
      { key: "whatsappNumber", label: "WhatsApp (só números, com DDD)", hint: "Usado nos botões de contratação e atendimento." },
      { key: "whatsappLink", label: "Link curto do WhatsApp", type: "url" },
      { key: "email", label: "E-mail" },
      { key: "address", label: "Endereço" },
      { key: "businessHours", label: "Horário de atendimento" },
    ],
  },
  {
    title: "Redes sociais",
    fields: [
      { key: "instagramUrl", label: "Link do Instagram", type: "url" },
      { key: "instagramHandle", label: "Nome no Instagram" },
    ],
  },
  {
    title: "Links externos",
    fields: [
      { key: "clientAreaUrl", label: "Central do Cliente", type: "url", hint: "Vazio: o botão leva ao atendimento pelo WhatsApp." },
      { key: "invoiceUrl", label: "Segunda via de fatura", type: "url", hint: "Vazio: leva ao WhatsApp." },
      { key: "supportUrl", label: "Suporte técnico", type: "url", hint: "Vazio: leva ao WhatsApp." },
      { key: "speedTestUrl", label: "Teste de velocidade", type: "url", hint: "Vazio: o atalho some do site." },
    ],
  },
  {
    title: "Marca",
    fields: [
      { key: "primaryColor", label: "Cor principal", hint: "Formato #E50914. Vazio usa o vermelho da marca." },
      { key: "logoUrl", label: "Endereço da logo", hint: "Preenchido ao enviar uma logo abaixo. Vazio usa a logo original." },
    ],
  },
];

function LogoPanel() {
  const refresh = useRefreshSite();
  const save = useMutation({
    mutationFn: async (logoUrl: string) => {
      const current = await settingsQuery.queryFn();
      const { error } = await supabase.from("site_settings").upsert({ id: "main", data: { ...current, logoUrl } });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Logo atualizada no site.");
      refresh(["admin-settings"]);
    },
    onError: () => toast.error("Não foi possível salvar a logo."),
  });
  return (
    <Panel title="Logo">
      <p className="mb-4 text-sm text-muted-foreground">
        Envie uma imagem PNG com fundo transparente, na horizontal. Ela substitui a logo do cabeçalho e do rodapé.
      </p>
      <div className="flex flex-wrap gap-2">
        <ImageUpload folder="brand" label="Enviar nova logo" onUploaded={(url) => save.mutate(url)} />
        <Button variant="ghost" onClick={() => save.mutate("")}>Usar a logo original</Button>
      </div>
    </Panel>
  );
}

function AdminsPanel() {
  const refresh = useRefreshSite();
  const [email, setEmail] = useState("");
  const emails = useQuery({
    queryKey: ["admin-emails"],
    queryFn: async () => {
      const { data, error } = await supabase.from("admin_emails").select("email").order("email");
      if (error) throw error;
      return data;
    },
  });
  const add = useMutation({
    mutationFn: async (value: string) => {
      const { error } = await supabase.from("admin_emails").insert({ email: value });
      if (error) throw error;
    },
    onSuccess: () => {
      setEmail("");
      toast.success("E-mail autorizado.");
      refresh(["admin-emails"]);
    },
    onError: () => toast.error("Não foi possível autorizar este e-mail."),
  });
  const remove = useMutation({
    mutationFn: async (value: string) => {
      const { error } = await supabase.from("admin_emails").delete().eq("email", value);
      if (error) throw error;
    },
    onSuccess: () => refresh(["admin-emails"]),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(value)) return void toast.error("Informe um e-mail válido.");
    add.mutate(value);
  };

  return (
    <Panel title="Outros administradores">
      <p className="mb-4 text-sm text-muted-foreground">
        Autorize o e-mail de quem também deve acessar o painel. A pessoa recebe o acesso ao criar a conta com esse e-mail.
      </p>
      <form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row">
        <Input type="email" aria-label="E-mail a autorizar" placeholder="pessoa@empresa.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" variant="brand" disabled={add.isPending}><Plus /> Autorizar</Button>
      </form>
      <div className="mt-4">
        {!emails.data?.length ? (
          <EmptyState>Nenhum outro e-mail autorizado.</EmptyState>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {emails.data.map((row) => (
              <li key={row.email} className="flex items-center justify-between gap-3 py-2">
                {row.email}
                <Button variant="outline" size="icon" aria-label={`Remover ${row.email}`} onClick={() => remove.mutate(row.email)}><Trash2 /></Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Panel>
  );
}

function SettingsAdmin() {
  return (
    <AdminPage title="Configurações" text="Contato, links, marca e acesso ao painel.">
      <SettingsForm groups={GROUPS} />
      <LogoPanel />
      <AdminsPanel />
    </AdminPage>
  );
}

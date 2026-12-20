import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contactSchema } from "@/lib/site-schemas";
import { submitContact } from "@/lib/site.functions";

export function formatPhone(value: string): string {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function ContactForm() {
  const [form, setForm] = useState({ name: "", phone: "", message: "", trap: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const send = useServerFn(submitContact);
  const mutation = useMutation({ mutationFn: send });

  const set = (key: keyof typeof form, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        next[key] = key === "phone" ? "Informe o WhatsApp com DDD." : "Preencha este campo.";
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate({ data: form });
  };

  if (mutation.data?.ok) {
    return (
      <div role="status" className="rounded-lg border border-border bg-card p-8">
        <CheckCircle2 className="size-8 text-primary" />
        <p className="mt-4 font-display text-2xl font-extrabold">Mensagem recebida.</p>
        <p className="mt-2 text-muted-foreground">
          Nossa equipe vai retornar pelo WhatsApp informado.
        </p>
        <Button
          variant="onLight"
          size="cta"
          className="mt-6"
          onClick={() => {
            setForm({ name: "", phone: "", message: "", trap: "" });
            mutation.reset();
          }}
        >
          Enviar outra mensagem
        </Button>
      </div>
    );
  }

  const failed = mutation.isError || mutation.data?.ok === false;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 rounded-lg border border-border bg-card p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="contact-name">Nome</Label>
          <Input
            id="contact-name"
            autoComplete="name"
            maxLength={120}
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={Boolean(errors["name"])}
            className="h-11"
          />
          {errors["name"] && <p className="text-xs text-destructive">{errors["name"]}</p>}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="contact-phone">WhatsApp</Label>
          <Input
            id="contact-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="(79) 90000-0000"
            value={form.phone}
            onChange={(e) => set("phone", formatPhone(e.target.value))}
            aria-invalid={Boolean(errors["phone"])}
            className="h-11"
          />
          {errors["phone"] && <p className="text-xs text-destructive">{errors["phone"]}</p>}
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="contact-message">Mensagem</Label>
        <Textarea
          id="contact-message"
          rows={5}
          maxLength={1500}
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
          aria-invalid={Boolean(errors["message"])}
        />
        {errors["message"] && <p className="text-xs text-destructive">{errors["message"]}</p>}
      </div>
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={form.trap}
        onChange={(e) => set("trap", e.target.value)}
        className="hidden"
      />
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          Não foi possível enviar agora. Tente novamente ou fale com a gente pelo WhatsApp.
        </p>
      )}
      <Button type="submit" variant="brand" size="cta" disabled={mutation.isPending} className="sm:w-fit">
        {mutation.isPending && <Loader2 className="animate-spin" />} Enviar mensagem
      </Button>
    </form>
  );
}

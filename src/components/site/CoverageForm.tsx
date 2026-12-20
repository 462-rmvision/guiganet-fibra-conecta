import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Clock, Loader2, MapPin } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSite } from "@/hooks/use-site";
import type { CoverageResult } from "@/lib/coverage";
import { coverageSchema } from "@/lib/site-schemas";
import { checkCoverage } from "@/lib/site.functions";
import { formatPhone } from "./ContactForm";
import { WhatsAppIcon } from "./icons";

const STATES = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");

const EMPTY = {
  name: "",
  phone: "",
  cep: "",
  state: "",
  city: "",
  neighborhood: "",
  street: "",
  number: "",
  complement: "",
  trap: "",
};
type Form = typeof EMPTY;

const RESULT_COPY: Record<CoverageResult, { title: string; text: string }> = {
  pending: {
    title: "Recebemos seu endereço!",
    text: "Nossa equipe poderá confirmar a disponibilidade para você.",
  },
  available: {
    title: "Seu endereço fica em uma região atendida.",
    text: "Fale com a nossa equipe para confirmar a instalação no seu endereço.",
  },
  coming_soon: {
    title: "A GuiGaNet está chegando à sua região.",
    text: "Guardamos seu endereço e nossa equipe entra em contato quando a rede estiver disponível.",
  },
  unavailable: {
    title: "Ainda não atendemos esse endereço.",
    text: "Guardamos seu pedido para avisar você quando a GuiGaNet chegar à sua região.",
  },
};

function formatCep(value: string): string {
  const d = value.replace(/\D/g, "").slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

type ViaCep = { erro?: boolean | string; uf?: string; localidade?: string; bairro?: string; logradouro?: string };

export function CoverageForm() {
  const { whatsapp } = useSite();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [cepState, setCepState] = useState<"idle" | "loading" | "found" | "not_found" | "error">("idle");
  const lastCep = useRef("");
  const check = useServerFn(checkCoverage);
  const mutation = useMutation({ mutationFn: check });

  const set = (key: keyof Form, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const lookupCep = async (digits: string) => {
    if (digits.length !== 8 || digits === lastCep.current) return;
    lastCep.current = digits;
    setCepState("loading");
    try {
      const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      if (!response.ok) throw new Error(`ViaCEP ${response.status}`);
      const data = (await response.json()) as ViaCep;
      if (data.erro) {
        setCepState("not_found");
        return;
      }
      setForm((prev) => ({
        ...prev,
        state: data.uf || prev.state,
        city: data.localidade || prev.city,
        neighborhood: data.bairro || prev.neighborhood,
        street: data.logradouro || prev.street,
      }));
      setCepState("found");
    } catch {
      setCepState("error");
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = coverageSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        next[key] =
          key === "phone" ? "Informe o WhatsApp com DDD." : key === "cep" ? "Informe um CEP com 8 números." : "Preencha este campo.";
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate({ data: form });
  };

  if (mutation.data?.ok) {
    const copy = RESULT_COPY[mutation.data.result];
    const Icon = mutation.data.result === "available" ? CheckCircle2 : Clock;
    const message = `Olá! Consultei a cobertura da GuiGaNet Fibra no site. Meu endereço: ${form.street}, ${form.number}, ${form.neighborhood}, ${form.city} - ${form.state}, CEP ${form.cep}.`;
    return (
      <div role="status" className="rounded-lg border border-border bg-card p-6 shadow-panel sm:p-9">
        <Icon className="size-9 text-primary" />
        <p className="mt-5 font-display text-2xl font-extrabold sm:text-3xl">{copy.title}</p>
        <p className="mt-3 text-muted-foreground">{copy.text}</p>
        <p className="mt-5 flex items-start gap-2 border-t border-border pt-5 text-sm">
          <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
          {form.street}, {form.number} · {form.neighborhood} · {form.city} - {form.state}
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="brand" size="cta">
            <a href={whatsapp(message)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon className="size-4" /> Continuar pelo WhatsApp
            </a>
          </Button>
          <Button
            variant="onLight"
            size="cta"
            onClick={() => {
              setForm(EMPTY);
              lastCep.current = "";
              setCepState("idle");
              mutation.reset();
            }}
          >
            Consultar outro endereço
          </Button>
        </div>
      </div>
    );
  }

  const failed = mutation.isError || mutation.data?.ok === false;
  const field = (key: keyof Form, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="grid gap-2">
      <Label htmlFor={`cov-${key}`}>{label}</Label>
      <Input
        id={`cov-${key}`}
        value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        aria-invalid={Boolean(errors[key])}
        className="h-11"
        {...props}
      />
      {errors[key] && <p className="text-xs text-destructive">{errors[key]}</p>}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 rounded-lg border border-border bg-card p-6 shadow-panel sm:p-9">
      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", "Nome", { autoComplete: "name", maxLength: 120 })}
        {field("phone", "WhatsApp", {
          type: "tel",
          inputMode: "tel",
          autoComplete: "tel",
          placeholder: "(79) 90000-0000",
          onChange: (e) => set("phone", formatPhone(e.target.value)),
        })}
      </div>

      <div className="grid gap-5 sm:grid-cols-[11rem_minmax(0,1fr)]">
        <div className="grid gap-2">
          <Label htmlFor="cov-cep">CEP</Label>
          <div className="relative">
            <Input
              id="cov-cep"
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="00000-000"
              value={form.cep}
              onChange={(e) => {
                const value = formatCep(e.target.value);
                set("cep", value);
                void lookupCep(value.replace(/\D/g, ""));
              }}
              aria-invalid={Boolean(errors["cep"])}
              aria-describedby="cov-cep-status"
              className="h-11 pr-9"
            />
            {cepState === "loading" && (
              <Loader2 className="absolute right-3 top-3.5 size-4 animate-spin text-muted-foreground" />
            )}
          </div>
        </div>
        <p id="cov-cep-status" aria-live="polite" className="self-end pb-3 text-xs text-muted-foreground">
          {errors["cep"] ? (
            <span className="text-destructive">{errors["cep"]}</span>
          ) : cepState === "found" ? (
            "Endereço encontrado. Confira e complete com o número."
          ) : cepState === "not_found" ? (
            "CEP não encontrado. Preencha o endereço manualmente."
          ) : cepState === "error" ? (
            "Não foi possível consultar o CEP agora. Preencha o endereço manualmente."
          ) : (
            "Digite o CEP para preencher o endereço automaticamente."
          )}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-[7rem_minmax(0,1fr)]">
        <div className="grid gap-2">
          <Label htmlFor="cov-state">Estado</Label>
          <Select value={form.state} onValueChange={(value) => set("state", value)}>
            <SelectTrigger id="cov-state" aria-invalid={Boolean(errors["state"])} className="h-11">
              <SelectValue placeholder="UF" />
            </SelectTrigger>
            <SelectContent>
              {STATES.map((uf) => (
                <SelectItem key={uf} value={uf}>
                  {uf}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors["state"] && <p className="text-xs text-destructive">Selecione.</p>}
        </div>
        {field("city", "Cidade", { autoComplete: "address-level2", maxLength: 120 })}
      </div>

      {field("neighborhood", "Bairro", { maxLength: 120 })}

      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_8rem]">
        {field("street", "Rua", { autoComplete: "address-line1", maxLength: 160 })}
        {field("number", "Número", { maxLength: 20 })}
      </div>

      {field("complement", "Complemento (opcional)", { maxLength: 120 })}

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

      <Button type="submit" variant="brand" size="cta" disabled={mutation.isPending}>
        {mutation.isPending && <Loader2 className="animate-spin" />} Consultar cobertura
      </Button>
    </form>
  );
}

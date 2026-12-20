import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import logo from "@/assets/logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Acesso ao painel | GuiGaNet Fibra" },
      { name: "description", content: "Acesso da equipe ao painel administrativo da GuiGaNet Fibra." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // The first account created becomes the administrator; after that, sign-up is closed here.
  const adminExists = useQuery({
    queryKey: ["admin-exists"],
    queryFn: async () => {
      const { data, error: rpcError } = await supabase.rpc("admin_exists");
      if (rpcError) throw rpcError;
      return data;
    },
  });
  const canSignUp = adminExists.data === false;

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  useEffect(() => {
    if (canSignUp) setMode("signup");
  }, [canSignUp]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Informe um e-mail válido.");
    if (password.length < 8) return setError("A senha precisa ter pelo menos 8 caracteres.");
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (signUpError) throw signUpError;
        if (data.session) await navigate({ to: "/admin", replace: true });
        else {
          setNotice("Conta criada. Abra o link de confirmação enviado para o seu e-mail e depois entre aqui.");
          setMode("login");
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (signInError) throw signInError;
        await navigate({ to: "/admin", replace: true });
      }
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "";
      setError(
        /invalid login/i.test(message)
          ? "E-mail ou senha incorretos."
          : /not confirmed/i.test(message)
            ? "Confirme seu e-mail pelo link que enviamos antes de entrar."
            : /already registered/i.test(message)
              ? "Este e-mail já tem uma conta. Entre com a sua senha."
              : "Não foi possível concluir. Tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-ink px-4 py-10">
      <div className="w-full max-w-sm">
        <Link to="/" aria-label="Voltar ao site">
          <img src={logo.url} alt="GuiGaNet Fibra" width={720} height={603} className="mx-auto h-28 w-auto" />
        </Link>
        <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-5 rounded-lg bg-card p-7">
          <div>
            <h1 className="text-2xl font-extrabold">
              {mode === "signup" ? "Criar acesso do administrador" : "Painel administrativo"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {mode === "signup"
                ? "A primeira conta criada será a administradora do site."
                : "Entre com seu e-mail e senha."}
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="auth-email">E-mail</Label>
            <Input id="auth-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="auth-password">Senha</Label>
            <Input
              id="auth-password"
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11"
            />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {notice && <p role="status" className="text-sm text-foreground">{notice}</p>}
          <Button type="submit" variant="brand" size="cta" disabled={busy}>
            {busy && <Loader2 className="animate-spin" />}
            {mode === "signup" ? "Criar conta" : "Entrar"}
          </Button>
          {canSignUp && (
            <button
              type="button"
              onClick={() => setMode(mode === "signup" ? "login" : "signup")}
              className="text-sm text-muted-foreground underline underline-offset-4"
            >
              {mode === "signup" ? "Já tenho conta" : "Criar a conta do administrador"}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

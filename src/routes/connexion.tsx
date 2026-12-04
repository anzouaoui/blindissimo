import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

export const Route = createFileRoute("/connexion")({
  head: () => ({
    meta: [
      { title: "Connexion — Classico Quizz" },
      { name: "description", content: "Créez votre compte pour réserver votre pseudo et enregistrer vos scores." },
      { property: "og:title", content: "Connexion — Classico Quizz" },
      { property: "og:description", content: "Créez votre compte pour réserver votre pseudo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const GoogleG = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
);

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "up") {
        const name = username.trim();
        const { data: taken } = await supabase.from("profiles").select("id").ilike("username", name).maybeSingle();
        if (taken) { toast.error("Ce pseudo est déjà pris."); return; }
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: window.location.origin, data: { username: name } },
        });
        if (error) throw error;
        setSent(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/" });
      }
    } catch (err) {
      toast.error(err instanceof Error && /Invalid login/.test(err.message) ? "Email ou mot de passe incorrect." : "Une erreur est survenue, réessayez.");
    } finally { setBusy(false); }
  }

  async function social(provider: "google" | "lovable") {
    const r = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (r.error) { toast.error("La connexion a échoué."); return; }
    if (r.redirected) return;
    navigate({ to: "/" });
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-sm px-6 pb-20">
        <h1 className="text-center font-display text-4xl font-extrabold">{mode === "in" ? "Connexion" : "Inscription"}</h1>
        {sent ? (
          <p className="mt-8 rounded-lg border border-primary bg-primary/10 p-5 text-center">
            Vérifiez votre boîte mail pour confirmer votre compte, puis revenez vous connecter.
          </p>
        ) : (
          <>
            <div className="mt-8 grid gap-3">
              <Button type="button" variant="outline" className="h-11 border-[#747775] bg-white text-[#1F1F1F] hover:bg-white/90 hover:text-[#1F1F1F]" onClick={() => social("google")}>
                <GoogleG /> Continuer avec Google
              </Button>
              <Button type="button" variant="outline" className="h-11" onClick={() => social("lovable")}>
                <LovableMark className="size-[18px]" /> Continuer avec Lovable
              </Button>
            </div>
            <div className="my-6 text-center text-xs uppercase tracking-widest text-muted-foreground">ou par email</div>
            <form className="grid gap-4" onSubmit={submit}>
              {mode === "up" && (
                <div className="grid gap-2">
                  <Label htmlFor="username">Pseudo</Label>
                  <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} minLength={2} maxLength={24} required />
                </div>
              )}
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Mot de passe</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
              </div>
              <Button type="submit" disabled={busy}>{mode === "in" ? "Se connecter" : "Créer mon compte"}</Button>
            </form>
            <p className="mt-6 text-center text-sm text-muted-foreground">
              {mode === "in" ? "Pas encore de compte ?" : "Déjà inscrit ?"}{" "}
              <button className="text-primary underline" onClick={() => setMode(mode === "in" ? "up" : "in")}>
                {mode === "in" ? "S'inscrire" : "Se connecter"}
              </button>
            </p>
          </>
        )}
      </main>
    </div>
  );
}

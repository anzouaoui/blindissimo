import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { styleLevelNames, parseStyle, type MusicStyle } from "@/lib/music-styles";
import { StyleSelector } from "@/components/style-selector";

export const Route = createFileRoute("/profil")({
  head: () => ({
    meta: [
      { title: "Mon profil — Classico Quizz" },
      { name: "description", content: "Vos paramètres et vos meilleurs scores." },
      { property: "og:title", content: "Mon profil — Classico Quizz" },
      { property: "og:description", content: "Vos paramètres et vos meilleurs scores." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Profile,
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 border-t border-border py-5 sm:py-6">
      <h2 className="mb-4 font-display text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Profile() {
  const navigate = useNavigate();
  const { user, username, ready, setUsername } = useAuth();
  const [name, setName] = useState("");
  const [best, setBest] = useState<Record<number, number>>({});
  const [style, setStyle] = useState<MusicStyle>("classical");
  const [current, setCurrent] = useState("");
  const [pwd, setPwd] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (username) setName(username); }, [username]);
  useEffect(() => {
    if (!user) return;
    let alive = true;
    setBest({});
    supabase.from("scores").select("level, score, style").eq("user_id", user.id).then(({ data }) => {
      const b: Record<number, number> = {};
      for (const r of data ?? []) if (parseStyle(r.style) === style) b[r.level] = Math.max(b[r.level] ?? 0, r.score);
      if (alive) setBest(b);
    });
    return () => { alive = false; };
  }, [user, style]);

  if (!ready) return <div className="min-h-screen"><SiteHeader /></div>;
  if (!user) {
    return (
      <div className="min-h-screen">
        <SiteHeader />
        <p className="p-10 text-center text-muted-foreground">
          <Link to="/connexion" className="text-primary underline">Connectez-vous</Link> pour accéder à votre profil.
        </p>
      </div>
    );
  }
  const isEmailUser = user.app_metadata?.["provider"] === "email";

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from("profiles").update({ username: name.trim() }).eq("id", user.id);
    setBusy(false);
    if (error) { toast.error(error.code === "23505" ? "Ce pseudo est déjà pris." : "Le pseudo n'a pas pu être modifié."); return; }
    setUsername(name.trim());
    toast.success("Pseudo mis à jour.");
  }

  async function savePwd(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pwd, current_password: current } as Parameters<typeof supabase.auth.updateUser>[0]);
    setBusy(false);
    if (error) { toast.error("Le mot de passe n'a pas pu être modifié. Vérifiez le mot de passe actuel."); return; }
    setPwd(""); setCurrent("");
    toast.success("Mot de passe modifié.");
  }

  const played = Object.keys(best).length;
  const total = Object.values(best).reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto grid max-w-2xl gap-4 px-4 pb-10 sm:gap-6 sm:px-6 sm:pb-20">
        <div className="text-center">
          <h1 className="break-words font-display text-3xl font-extrabold sm:text-5xl">{username}</h1>
          <p className="mt-2 break-all text-muted-foreground">{user.email}</p>
        </div>

        <Section title="Mes meilleurs scores">
          <div className="mb-4"><StyleSelector value={style} onChange={setStyle} /></div>
          <p className="mb-4 text-sm text-muted-foreground">{played} niveau{played > 1 ? "x" : ""} joué{played > 1 ? "s" : ""} · {total} / {styleLevelNames(style).length * 20} points</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {styleLevelNames(style).map((n, i) => (
              <li key={n} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-md bg-muted/50 px-3 py-2 text-sm">
                <span className="truncate">{i + 1}. {n}</span>
                <span className={best[i + 1] !== undefined ? "font-semibold text-primary" : "text-muted-foreground"}>
                  {best[i + 1] !== undefined ? `${best[i + 1]} / 20` : "—"}
                </span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Pseudo">
          <form className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]" onSubmit={saveName}>
            <Input aria-label="Pseudo" value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={24} required />
            <Button type="submit" className="h-11" disabled={busy || name.trim() === username}>Enregistrer</Button>
          </form>
        </Section>

        {isEmailUser && (
          <Section title="Mot de passe">
            <form className="grid gap-4" onSubmit={savePwd}>
              <div className="grid gap-2">
                <Label htmlFor="current">Mot de passe actuel</Label>
                <Input id="current" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new">Nouveau mot de passe</Label>
                <Input id="new" type="password" value={pwd} onChange={(e) => setPwd(e.target.value)} minLength={6} required />
              </div>
              <Button type="submit" disabled={busy} className="h-11 w-full sm:w-auto sm:justify-self-start">Changer le mot de passe</Button>
            </form>
          </Section>
        )}

        <Button variant="outline" className="h-11 w-full sm:w-auto sm:justify-self-center" onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/" }); }}>
          Se déconnecter
        </Button>
      </main>
    </div>
  );
}

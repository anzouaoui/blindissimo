import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { buildMatchQuestions, type MatchStyle } from "@/lib/game";
import { MUSIC_STYLES } from "@/lib/music-styles";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/match/")({
  head: () => ({
    meta: [
      { title: "Match entre amis — Blindissimo" },
      { name: "description", content: "Créez un match de blind test jusqu'à 8 joueurs, en direct ou chacun à son rythme." },
      { property: "og:title", content: "Match entre amis — Blindissimo" },
      { property: "og:description", content: "Créez un match de blind test jusqu'à 8 joueurs." },
    ],
  }),
  component: MatchHome,
});

function MatchHome() {
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const [style, setStyle] = useState<MatchStyle>("random");
  const [mode, setMode] = useState<"live" | "async">("live");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");

  const create = useMutation({
    mutationFn: async () => {
      const questions = buildMatchQuestions(style, MUSIC_STYLES.map((s) => s.id));
      const { data, error } = await supabase.rpc("create_match", { _mode: mode, _style: style, _questions: questions, _name: name.trim() });
      if (error) throw error;
      return data;
    },
    onSuccess: (c) => navigate({ to: "/match/$code", params: { code: c } }),
    onError: () => toast.error("Le match n'a pas pu être créé."),
  });

  const pill = (active: boolean) => `h-auto min-h-11 min-w-0 whitespace-normal px-2 py-2 leading-snug ${active ? "border-primary bg-primary/15 text-foreground" : ""}`;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pb-10 sm:px-6">
        <h1 className="mb-2 font-display text-3xl font-extrabold sm:text-4xl">Match <span className="text-primary">entre amis</span></h1>
        <p className="mb-6 text-muted-foreground">Jusqu'à 8 joueurs, 20 extraits de tous niveaux, un classement à la fin.</p>
        {!ready ? null : !user ? (
          <p className="text-muted-foreground"><Link to="/connexion" className="text-primary underline">Connectez-vous</Link> pour créer ou rejoindre un match.</p>
        ) : (
          <div className="grid gap-6">
            <section className="rounded-lg border border-border bg-card/70 p-4 sm:p-6">
              <h2 className="mb-3 font-display text-xl font-bold">Rejoindre un match</h2>
              <form className="grid grid-cols-[minmax(0,1fr)_auto] gap-2" onSubmit={(e) => { e.preventDefault(); if (code.trim()) navigate({ to: "/match/$code", params: { code: code.trim().toUpperCase() } }); }}>
                <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code du match" aria-label="Code du match" className="h-11 uppercase" maxLength={6} />
                <Button type="submit" className="h-11">Rejoindre</Button>
              </form>
            </section>
            <section className="rounded-lg border border-border bg-card/70 p-4 sm:p-6">
              <h2 className="mb-1 font-display text-xl font-bold">Créer un salon privé</h2>
              <p className="mb-3 text-sm text-muted-foreground">Seules les personnes qui ont le code pourront entrer.</p>
              <label htmlFor="room-name" className="mb-2 block text-sm text-muted-foreground">Nom du salon</label>
              <Input id="room-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Soirée blind test" maxLength={40} className="mb-5 h-11" />
              <p className="mb-2 text-sm text-muted-foreground">Catégorie</p>
              <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <Button variant="outline" className={pill(style === "random")} onClick={() => setStyle("random")}>Aléatoire</Button>
                {MUSIC_STYLES.map((s) => <Button key={s.id} variant="outline" className={pill(style === s.id)} onClick={() => setStyle(s.id)}>{s.shortLabel}</Button>)}
              </div>
              <p className="mb-2 text-sm text-muted-foreground">Façon de jouer</p>
              <div className="mb-5 grid gap-2 sm:grid-cols-2">
                <Button variant="outline" className={`${pill(mode === "live")} flex-col items-start text-left`} onClick={() => setMode("live")}>
                  <span className="font-semibold">En direct</span><span className="text-xs text-muted-foreground">Même extrait pour tous, au même moment</span>
                </Button>
                <Button variant="outline" className={`${pill(mode === "async")} flex-col items-start text-left`} onClick={() => setMode("async")}>
                  <span className="font-semibold">Chacun à son rythme</span><span className="text-xs text-muted-foreground">Classement quand tout le monde a joué</span>
                </Button>
              </div>
              <Button className="h-12 w-full" onClick={() => create.mutate()} disabled={create.isPending}>Créer le salon</Button>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

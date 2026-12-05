import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Globe2, Loader2, Lock, RefreshCw, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { buildMatchQuestions, type MatchStyle } from "@/lib/game";
import { MUSIC_STYLES, parseStyle, styleInfo } from "@/lib/music-styles";
import { hasOpenSeat, MAX_MATCH_PLAYERS } from "@/lib/public-rooms";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/match/")({
  head: () => ({
    meta: [
      { title: "Salons multijoueurs — Blindissimo" },
      { name: "description", content: "Créez un salon public ou privé et jouez à un blind test jusqu'à 8 joueurs." },
      { property: "og:title", content: "Salons multijoueurs — Blindissimo" },
      { property: "og:description", content: "Rejoignez un salon public ou créez un blind test jusqu'à 8 joueurs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MatchHome,
});

function MatchHome() {
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const [style, setStyle] = useState<MatchStyle>("random");
  const [mode, setMode] = useState<"live" | "async">("live");
  const [visibility, setVisibility] = useState<"public" | "private">("private");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");

  const rooms = useQuery({
    queryKey: ["public-rooms", user?.id],
    enabled: !!user,
    refetchInterval: 5000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("public_rooms");
      if (error) throw error;
      return data;
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const questions = buildMatchQuestions(style, MUSIC_STYLES.map((s) => s.id));
      const args = { _mode: mode, _style: style, _questions: questions, _name: name.trim() };
      const { data, error } = visibility === "public"
        ? await supabase.rpc("create_public_match", args)
        : await supabase.rpc("create_match", args);
      if (error) throw error;
      return data;
    },
    onSuccess: (c) => navigate({ to: "/match/$code", params: { code: c } }),
    onError: () => toast.error("Le salon n'a pas pu être créé."),
  });

  const pill = (active: boolean) => `h-auto min-h-11 min-w-0 whitespace-normal px-2 py-2 leading-snug ${active ? "border-primary bg-primary/15 text-foreground" : ""}`;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pb-10 sm:px-6">
        <h1 className="mb-2 font-display text-3xl font-extrabold sm:text-4xl">Matchs <span className="text-primary">multijoueurs</span></h1>
        <p className="mb-6 text-muted-foreground">Jusqu'à 8 joueurs, 20 extraits de tous niveaux, un classement à la fin.</p>
        {!ready ? null : !user ? (
          <p className="text-muted-foreground"><Link to="/connexion" className="text-primary underline">Connectez-vous</Link> pour créer ou rejoindre un salon.</p>
        ) : (
          <div className="grid gap-6">
            <section className="rounded-lg border border-border bg-card/70 p-4 sm:p-6" aria-labelledby="public-rooms-title">
              <div className="mb-1 flex items-center justify-between gap-3">
                <h2 id="public-rooms-title" className="flex items-center gap-2 font-display text-xl font-bold"><Globe2 className="size-5 text-primary" /> Salons publics</h2>
                <Button variant="ghost" size="icon" className="size-11" onClick={() => rooms.refetch()} disabled={rooms.isFetching} aria-label="Actualiser les salons publics" title="Actualiser">
                  <RefreshCw className={`size-4 ${rooms.isFetching ? "animate-spin" : ""}`} />
                </Button>
              </div>
              <p className="mb-4 text-sm text-muted-foreground">Rejoignez directement un salon ouvert, sans code.</p>
              {rooms.isPending ? <Loader2 className="mx-auto animate-spin text-primary" aria-label="Chargement des salons" /> : rooms.error ? (
                <div className="text-center text-sm text-muted-foreground">
                  <p className="mb-3">Les salons publics ne peuvent pas être chargés.</p>
                  <Button variant="outline" className="h-11" onClick={() => rooms.refetch()}>Réessayer</Button>
                </div>
              ) : rooms.data.length === 0 ? (
                <p className="rounded-md border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">Aucun salon public pour le moment. Créez le premier ci-dessous.</p>
              ) : (
                <ul className="grid gap-3">
                  {rooms.data.map((room) => {
                    const open = hasOpenSeat(room.player_count);
                    const category = room.style === "random" ? "Aléatoire" : styleInfo(parseStyle(room.style))?.label ?? room.style;
                    return (
                      <li key={room.code} className="rounded-lg border border-border bg-background/40 p-4">
                        <div className="mb-3 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="break-words font-display text-lg font-bold">{room.name || `Salon de ${room.host_name}`}</h3>
                            <p className="mt-1 text-sm text-muted-foreground">{category} · {room.mode === "live" ? "En direct" : "Chacun à son rythme"}</p>
                            <p className="mt-1 text-xs text-muted-foreground">Organisé par {room.host_name}</p>
                          </div>
                          <span className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-sm ${open ? "bg-secondary text-foreground" : "bg-muted text-muted-foreground"}`}>
                            <Users className="size-4" /> {room.player_count} / {MAX_MATCH_PLAYERS}
                          </span>
                        </div>
                        <Button className="h-11 w-full" disabled={!open} onClick={() => navigate({ to: "/match/$code", params: { code: room.code } })}>
                          {open ? "Rejoindre ce salon" : "Salon complet"}
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="rounded-lg border border-border bg-card/70 p-4 sm:p-6">
              <h2 className="mb-3 font-display text-xl font-bold">Rejoindre un salon privé</h2>
              <form className="grid grid-cols-[minmax(0,1fr)_auto] gap-2" onSubmit={(e) => { e.preventDefault(); if (code.trim()) navigate({ to: "/match/$code", params: { code: code.trim().toUpperCase() } }); }}>
                <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code du salon" aria-label="Code du salon privé" className="h-11 uppercase" maxLength={6} />
                <Button type="submit" className="h-11">Rejoindre</Button>
              </form>
            </section>

            <section className="rounded-lg border border-border bg-card/70 p-4 sm:p-6">
              <h2 className="mb-1 font-display text-xl font-bold">Créer un salon</h2>
              <p className="mb-4 text-sm text-muted-foreground">Choisissez qui peut vous rejoindre, puis vos réglages.</p>
              <p className="mb-2 text-sm text-muted-foreground">Accès au salon</p>
              <div className="mb-5 grid grid-cols-2 gap-2">
                <Button variant="outline" className={pill(visibility === "public")} onClick={() => setVisibility("public")}><Globe2 className="size-4" /> Public</Button>
                <Button variant="outline" className={pill(visibility === "private")} onClick={() => setVisibility("private")}><Lock className="size-4" /> Privé</Button>
              </div>
              <p className="mb-5 rounded-md bg-secondary px-3 py-2 text-sm text-muted-foreground">
                {visibility === "public" ? "Tous les joueurs connectés pourront voir et rejoindre ce salon, jusqu'à 8 participants." : "Seules les personnes qui ont le code ou le lien pourront entrer."}
              </p>
              <label htmlFor="room-name" className="mb-2 block text-sm text-muted-foreground">Nom du salon <span className="text-xs">(facultatif)</span></label>
              <Input id="room-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={visibility === "public" ? "Blind test entre passionnés" : "Soirée blind test"} maxLength={40} className="mb-5 h-11" />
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
              <Button className="h-12 w-full" onClick={() => create.mutate()} disabled={create.isPending}>{create.isPending ? "Création…" : `Créer le salon ${visibility === "public" ? "public" : "privé"}`}</Button>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

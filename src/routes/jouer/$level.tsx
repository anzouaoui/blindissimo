import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { buildQuestions, type Question } from "@/lib/game";
import { LEVEL_NAMES } from "@/lib/pieces";
import { findPreview } from "@/lib/preview";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/jouer/$level")({
  loader: ({ params }) => {
    const level = Number(params.level);
    if (!Number.isInteger(level) || level < 1 || level > 10) throw notFound();
    return { level };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `Niveau ${loaderData.level} — Classico Quizz` : "Classico Quizz" },
      { name: "description", content: "Écoutez l'extrait et trouvez le compositeur." },
      { property: "og:title", content: "Jouer — Classico Quizz" },
      { property: "og:description", content: "Écoutez l'extrait et trouvez le compositeur." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Game,
  notFoundComponent: () => (
    <div className="p-10 text-center">Ce niveau n'existe pas. <Link to="/" className="text-primary underline">Retour</Link></div>
  ),
  errorComponent: () => <div className="p-10 text-center">Le jeu n'a pas pu se charger.</div>,
});

function Game() {
  const { level } = Route.useLoaderData();
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    setQuestions(buildQuestions(level));
    setIndex(0); setScore(0); setPicked(null);
  }, [level]);

  if (!questions) return <Shell level={level}><Loader2 className="mx-auto animate-spin" /></Shell>;
  const done = index >= questions.length;
  const q = questions[index];

  return (
    <Shell level={level}>
      {done || !q ? (
        <Finish level={level} score={score} total={questions.length} onReplay={() => { setQuestions(buildQuestions(level)); setIndex(0); setScore(0); setPicked(null); }} />
      ) : (
        <div>
          <div className="mb-6 flex items-center justify-between text-sm text-muted-foreground">
            <span>Morceau {index + 1} / {questions.length}</span>
            <span>Score : <strong className="text-primary">{score}</strong></span>
          </div>
          <Player key={`${index}-${q.query}`} piece={q} />
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {q.choices.map((c) => {
              const state = picked ? (c === q.composer ? "border-success bg-success/20" : c === picked ? "border-destructive bg-destructive/20" : "opacity-60") : "hover:border-primary";
              return (
                <button
                  key={c}
                  disabled={!!picked}
                  onClick={() => { setPicked(c); if (c === q.composer) setScore((s) => s + 1); }}
                  className={`rounded-lg border border-border bg-card px-5 py-4 text-left font-display text-xl transition ${state}`}
                >
                  {c}
                </button>
              );
            })}
          </div>
          {picked && (
            <div className="mt-6 flex flex-col items-center gap-3 text-center">
              <p className="text-muted-foreground">
                {picked === q.composer ? "Bravo !" : "Raté…"} C'était <em className="text-foreground">{q.title}</em> de <strong className="text-primary">{q.composer}</strong>.
              </p>
              <Button onClick={() => { setPicked(null); setIndex((i) => i + 1); }}>
                {index + 1 < questions.length ? "Morceau suivant" : "Voir mon score"}
              </Button>
            </div>
          )}
        </div>
      )}
    </Shell>
  );
}

function Shell({ level, children }: { level: number; children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-6 pb-20">
        <h1 className="mb-8 text-center font-display text-4xl font-extrabold">
          Niveau {level} <span className="text-primary">· {LEVEL_NAMES[level - 1]}</span>
        </h1>
        {children}
      </main>
    </div>
  );
}

function Player({ piece }: { piece: { query: string; dz?: number } }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [url, setUrl] = useState<string | null | undefined>(undefined);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let alive = true;
    findPreview(piece).then((u) => alive && setUrl(u)).catch(() => alive && setUrl(null));
    return () => { alive = false; };
  }, [piece]);

  // L'extrait démarre dès qu'il est chargé. Si le navigateur bloque la lecture
  // automatique, le bouton reste disponible.
  useEffect(() => {
    if (!url) return;
    audio.current?.play().catch(() => {});
  }, [url]);

  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card/70 p-8">
      {url === undefined ? (
        <Loader2 className="size-16 animate-spin text-primary" aria-label="Chargement de l'extrait" />
      ) : url === null ? (
        <p className="text-muted-foreground">Extrait indisponible pour ce morceau — tentez votre chance !</p>
      ) : (
        <>
          <audio
            ref={audio}
            src={url}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 30))}
          />
          <button
            onClick={() => { if (playing) audio.current?.pause(); else audio.current?.play().catch(() => toast.error("Impossible de lancer l'extrait.")); }}
            className="flex size-24 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition hover:scale-105"
            aria-label={playing ? "Pause" : "Écouter l'extrait"}
          >
            {playing ? <Pause className="size-10" /> : <Play className="ml-1 size-10" />}
          </button>
          <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-primary transition-all" style={{ width: `${progress * 100}%` }} />
          </div>
        </>
      )}
    </div>
  );
}

function Finish({ level, score, total, onReplay }: { level: number; score: number; total: number; onReplay: () => void }) {
  const navigate = useNavigate();
  const { user, username, ready } = useAuth();
  const save = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("not signed in");
      const { error } = await supabase.from("scores").insert({ user_id: user.id, player_name: username ?? "joueur", level, score });
      if (error) throw error;
    },
    onSuccess: () => navigate({ to: "/classement", search: { niveau: level } }),
    onError: () => toast.error("Le score n'a pas pu être enregistré."),
  });
  return (
    <div className="rounded-xl border border-border bg-card/70 p-8 text-center">
      <p className="text-muted-foreground">Votre score</p>
      <p className="font-display text-7xl font-extrabold text-primary">{score}<span className="text-3xl text-muted-foreground"> / {total}</span></p>
      <div className="mt-6">
        {!ready ? null : user ? (
          <Button onClick={() => save.mutate()} disabled={save.isPending || save.isSuccess}>
            Enregistrer mon score{username ? ` (${username})` : ""}
          </Button>
        ) : (
          <p className="text-muted-foreground">
            <Link to="/connexion" className="text-primary underline">Connectez-vous</Link> pour enregistrer votre score.
          </p>
        )}
      </div>
      <div className="mt-4 flex justify-center gap-4 text-sm">
        <button onClick={onReplay} className="text-primary underline">Rejouer</button>
        {level < 10 && <Link to="/jouer/$level" params={{ level: String(level + 1) }} className="text-primary underline">Niveau suivant</Link>}
      </div>
    </div>
  );
}

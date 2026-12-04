import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { buildQuestions, type Question } from "@/lib/game";
import { parseStyle, styleSearch, styleLevelNames, styleInfo, type MusicStyle } from "@/lib/music-styles";
import { findPreview } from "@/lib/preview";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/jouer/$level")({
  validateSearch: styleSearch,
  loaderDeps: ({ search }) => ({ style: parseStyle(search.style) }),
  loader: ({ params, deps }) => {
    const level = Number(params.level);
    if (!Number.isInteger(level) || level < 1 || level > styleLevelNames(deps.style).length) throw notFound();
    return { level, style: deps.style };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${styleInfo(loaderData.style)?.label} · Niveau ${loaderData.level} — Classico Quizz` : "Jouer — Classico Quizz" },
      { name: "description", content: "Écoutez l'extrait et choisissez la bonne réponse parmi quatre propositions." },
      { property: "og:title", content: "Jouer — Classico Quizz" },
      { property: "og:description", content: "Un blind test classique, K-pop, génériques ou chanson française : écoutez et trouvez la bonne réponse." },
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
  const { level, style } = Route.useLoaderData();
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    setQuestions(buildQuestions(level, style));
    setIndex(0); setScore(0); setPicked(null);
  }, [level, style]);

  if (!questions) return <Shell level={level}><Loader2 className="mx-auto animate-spin" /></Shell>;
  const done = index >= questions.length;
  const q = questions[index];

  return (
    <Shell level={level}>
      {done || !q ? (
        <Finish level={level} style={style} score={score} total={questions.length} onReplay={() => { setQuestions(buildQuestions(level, style)); setIndex(0); setScore(0); setPicked(null); }} />
      ) : (
        <div>
          <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-sm text-muted-foreground sm:mb-6">
            <span>Morceau {index + 1} / {questions.length}</span>
            <span>Score : <strong className="text-primary">{score}</strong></span>
          </div>
          <p className="mb-4 text-center text-sm text-muted-foreground">{styleInfo(style)?.prompt}</p>
          <Player key={`${index}-${q.query}`} piece={q} />
          <div className="mt-5 grid gap-2 sm:mt-8 sm:grid-cols-2 sm:gap-3">
            {q.choices.map((c) => {
              const state = picked ? (c === q.composer ? "border-success bg-success/20" : c === picked ? "border-destructive bg-destructive/20" : "opacity-60") : "hover:border-primary";
              return (
                <Button variant="outline"
                  key={c}
                  disabled={!!picked}
                  onClick={() => { setPicked(c); if (c === q.composer) setScore((s) => s + 1); }}
                  className={`h-auto min-h-12 min-w-0 justify-start whitespace-normal rounded-lg border border-border bg-card px-4 py-3 text-left font-display text-lg leading-snug disabled:opacity-100 sm:min-h-16 sm:px-5 sm:text-xl ${state}`}
                >
                  {c}
                </Button>
              );
            })}
          </div>
          {picked && (
            <div className="mt-4 flex flex-col items-center gap-3 text-center sm:mt-6" aria-live="polite">
              <p className="text-muted-foreground">
                {picked === q.composer ? "Bravo !" : "Raté…"} C'était <em className="text-foreground">{q.title}</em> {style === "cartoons" ? "—" : "de"} <strong className="text-primary">{q.composer}</strong>.
              </p>
              <Button className="h-12 w-full sm:w-auto" onClick={() => { setPicked(null); setIndex((i) => i + 1); }}>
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
  const style = parseStyle(Route.useSearch().style);
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pb-10 sm:px-6 sm:pb-20">
        <Link to="/" search={{ style }} className="mb-3 inline-flex min-h-11 items-center text-sm text-primary">← {styleInfo(style)?.label}</Link>
        <h1 className="mb-5 text-center font-display text-2xl font-extrabold leading-snug sm:mb-8 sm:text-4xl">
          Niveau {level} <span className="text-primary">· {styleLevelNames(style)[level - 1]}</span>
        </h1>
        {children}
      </main>
    </div>
  );
}

function Player({ piece }: { piece: { query: string; dz?: number; strict?: boolean } }) {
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
    <div className="flex min-h-32 flex-col items-center justify-center gap-4 rounded-lg border border-border bg-card/70 p-4 text-center sm:min-h-48 sm:p-8">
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
          <Button
            onClick={() => { if (playing) audio.current?.pause(); else audio.current?.play().catch(() => toast.error("Impossible de lancer l'extrait.")); }}
            className="size-16 shrink-0 rounded-full p-0 motion-safe:transition-transform motion-safe:hover:scale-105 sm:size-24 [&_svg]:size-7 sm:[&_svg]:size-10"
            aria-label={playing ? "Pause" : "Écouter l'extrait"}
          >
            {playing ? <Pause className="size-10" /> : <Play className="ml-1 size-10" />}
          </Button>
          <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-primary transition-all" style={{ width: `${progress * 100}%` }} />
          </div>
        </>
      )}
    </div>
  );
}

function Finish({ level, style, score, total, onReplay }: { level: number; style: MusicStyle; score: number; total: number; onReplay: () => void }) {
  const navigate = useNavigate();
  const { user, username, ready } = useAuth();
  const save = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("not signed in");
      const { error } = await supabase.from("scores").insert({ user_id: user.id, player_name: username ?? "joueur", level, score, style });
      if (error) throw error;
    },
    onSuccess: () => navigate({ to: "/classement", search: { niveau: level, style } }),
    onError: () => toast.error("Le score n'a pas pu être enregistré."),
  });
  return (
    <div className="rounded-lg border border-border bg-card/70 p-5 text-center sm:p-8">
      <p className="text-muted-foreground">Votre score</p>
      <p className="font-display text-7xl font-extrabold text-primary">{score}<span className="text-3xl text-muted-foreground"> / {total}</span></p>
      <div className="mt-6">
        {!ready ? null : user ? (
          <Button className="h-auto min-h-12 w-full whitespace-normal break-words py-3" onClick={() => save.mutate()} disabled={save.isPending || save.isSuccess}>
            Enregistrer mon score{username ? ` (${username})` : ""}
          </Button>
        ) : (
          <p className="text-muted-foreground">
            <Link to="/connexion" className="text-primary underline">Connectez-vous</Link> pour enregistrer votre score.
          </p>
        )}
      </div>
      <div className="mt-4 grid gap-2 text-sm sm:flex sm:justify-center">
        <Button variant="outline" className="h-11" onClick={onReplay}>Rejouer</Button>
        {level < styleLevelNames(style).length && <Button asChild variant="outline" className="h-11"><Link to="/jouer/$level" params={{ level: String(level + 1) }} search={{ style }}>Niveau suivant</Link></Button>}
        <Button asChild variant="link" className="h-11"><Link to="/" search={{ style }}>Choisir un style</Link></Button>
      </div>
    </div>
  );
}
